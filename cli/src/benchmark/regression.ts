#!/usr/bin/env node
/**
 * oh-my-agent Benchmark Regression Detection
 * Tracks benchmark results over time, detects regressions with 5% threshold
 * Stores results in SQLite for historical comparison
 */

import Database from "better-sqlite3";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { z } from "zod";

const __filename = fileURLToPath(import.meta.url);
const __dirname = resolve(__filename, "..");

// Configuration
const REGRESSION_THRESHOLD = 0.05; // 5%
const DB_PATH = join(__dirname, "..", "..", "..", ".agents", "state", "benchmark-regression.db");

// Benchmark categories (matching portfolio standards)
const CATEGORIES = [
  "unit-tests",
  "integration-tests",
  "e2e-tests",
  "build-time",
  "bundle-size",
  "memory-usage",
  "startup-latency",
] as const;

type Category = (typeof CATEGORIES)[number];

// Schemas
const BenchmarkResultSchema = z.object({
  category: z.enum(CATEGORIES),
  name: z.string(),
  value: z.number(),
  unit: z.string(),
  metadata: z.record(z.unknown()).optional(),
  timestamp: z.number().optional(),
  commit: z.string().optional(),
  branch: z.string().optional(),
});

type BenchmarkResult = z.infer<typeof BenchmarkResultSchema>;

const RegressionReportSchema = z.object({
  category: z.string(),
  name: z.string(),
  currentValue: z.number(),
  baselineValue: z.number(),
  changePercent: z.number(),
  isRegression: z.boolean(),
  threshold: z.number(),
});

type RegressionReport = z.infer<typeof RegressionReportSchema>;

// Initialize database
function initDatabase(): Database {
  const dbDir = resolve(DB_PATH, "..");
  if (!existsSync(dbDir)) {
    mkdirSync(dbDir, { recursive: true });
  }

  const db = new Database(DB_PATH);
  
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS benchmark_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      name TEXT NOT NULL,
      value REAL NOT NULL,
      unit TEXT NOT NULL,
      metadata TEXT,
      timestamp INTEGER NOT NULL,
      commit_hash TEXT,
      branch TEXT,
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );
    
    CREATE INDEX IF NOT EXISTS idx_category_name ON benchmark_results(category, name);
    CREATE INDEX IF NOT EXISTS idx_timestamp ON benchmark_results(timestamp);
    CREATE INDEX IF NOT EXISTS idx_commit ON benchmark_results(commit_hash);
    
    CREATE TABLE IF NOT EXISTS baselines (
      category TEXT NOT NULL,
      name TEXT NOT NULL,
      value REAL NOT NULL,
      unit TEXT NOT NULL,
      commit_hash TEXT,
      updated_at INTEGER DEFAULT (strftime('%s', 'now')),
      PRIMARY KEY (category, name)
    );
  `);

  return db;
}

// Save benchmark result
function saveResult(db: Database, result: BenchmarkResult): void {
  const stmt = db.prepare(`
    INSERT INTO benchmark_results (category, name, value, unit, metadata, timestamp, commit_hash, branch)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    result.category,
    result.name,
    result.value,
    result.unit,
    result.metadata ? JSON.stringify(result.metadata) : null,
    result.timestamp ?? Date.now(),
    result.commit ?? null,
    result.branch ?? null
  );
}

// Get baseline for comparison
function getBaseline(db: Database, category: string, name: string): { value: number; unit: string } | null {
  const stmt = db.prepare(`
    SELECT value, unit FROM baselines WHERE category = ? AND name = ?
  `);
  return stmt.get(category, name) as { value: number; unit: string } | null;
}

// Update baseline
function updateBaseline(db: Database, category: string, name: string, value: number, unit: string, commit?: string): void {
  const stmt = db.prepare(`
    INSERT INTO baselines (category, name, value, unit, commit_hash, updated_at)
    VALUES (?, ?, ?, ?, ?, strftime('%s', 'now'))
    ON CONFLICT(category, name) DO UPDATE SET
      value = excluded.value,
      unit = excluded.unit,
      commit_hash = excluded.commit_hash,
      updated_at = strftime('%s', 'now')
  `);
  stmt.run(category, name, value, unit, commit ?? null);
}

// Get historical values for trend analysis
function getHistory(db: Database, category: string, name: string, limit = 30): Array<{ value: number; timestamp: number; commit: string | null }> {
  const stmt = db.prepare(`
    SELECT value, timestamp, commit_hash as commit FROM benchmark_results
    WHERE category = ? AND name = ?
    ORDER BY timestamp DESC
    LIMIT ?
  `);
  return stmt.all(category, name, limit) as Array<{ value: number; timestamp: number; commit: string | null }>;
}

// Detect regressions
function detectRegressions(db: Database, results: BenchmarkResult[]): RegressionReport[] {
  const regressions: RegressionReport[] = [];
  
  for (const result of results) {
    const baseline = getBaseline(db, result.category, result.name);
    
    if (baseline) {
      const changePercent = (result.value - baseline.value) / baseline.value;
      const isRegression = Math.abs(changePercent) > REGRESSION_THRESHOLD;
      
      // For metrics where lower is better (build-time, bundle-size, memory-usage, startup-latency)
      // For metrics where higher is better (tests passing)
      const lowerIsBetter = ["build-time", "bundle-size", "memory-usage", "startup-latency"].includes(result.category);
      const actualRegression = lowerIsBetter 
        ? changePercent > REGRESSION_THRESHOLD  // Value increased (worse)
        : changePercent < -REGRESSION_THRESHOLD; // Value decreased (worse)
      
      regressions.push({
        category: result.category,
        name: result.name,
        currentValue: result.value,
        baselineValue: baseline.value,
        changePercent: changePercent * 100,
        isRegression: actualRegression,
        threshold: REGRESSION_THRESHOLD * 100,
      });
    }
  }
  
  return regressions;
}

// Generate report
function generateReport(regressions: RegressionReport[], allResults: BenchmarkResult[]): string {
  const lines = [
    "# Benchmark Regression Report",
    "",
    `Generated: ${new Date().toISOString()}`,
    `Threshold: ${(REGRESSION_THRESHOLD * 100).toFixed(1)}%`,
    "",
    "## Summary",
    "",
  ];
  
  const regressionCount = regressions.filter(r => r.isRegression).length;
  lines.push(`- Total benchmarks: ${allResults.length}`);
  lines.push(`- Regressions detected: ${regressionCount}`);
  lines.push(`- Categories: ${CATEGORIES.join(", ")}`);
  lines.push("");
  
  if (regressionCount > 0) {
    lines.push("## ⚠️ Regressions Detected");
    lines.push("");
    
    for (const r of regressions.filter(r => r.isRegression)) {
      const direction = r.changePercent > 0 ? "⬆️ increased" : "⬇️ decreased";
      lines.push(`### ${r.category} / ${r.name}`);
      lines.push(`- **Current**: ${r.currentValue.toFixed(3)} ${allResults.find(a => a.category === r.category && a.name === r.name)?.unit || ""}`);
      lines.push(`- **Baseline**: ${r.baselineValue.toFixed(3)}`);
      lines.push(`- **Change**: ${r.changePercent.toFixed(2)}% ${direction}`);
      lines.push(`- **Threshold**: ±${r.threshold.toFixed(1)}%`);
      lines.push("");
    }
  } else {
    lines.push("## ✅ No Regressions Detected");
    lines.push("");
    lines.push("All benchmarks within acceptable thresholds.");
    lines.push("");
  }
  
  lines.push("## All Results");
  lines.push("");
  lines.push("| Category | Benchmark | Current | Baseline | Change | Status |");
  lines.push("|----------|-----------|---------|----------|--------|--------|");
  
  for (const result of allResults) {
    const baseline = getBaseline(initDatabase(), result.category, result.name);
    if (baseline) {
      const changePercent = ((result.value - baseline.value) / baseline.value) * 100;
      const lowerIsBetter = ["build-time", "bundle-size", "memory-usage", "startup-latency"].includes(result.category);
      const isRegression = lowerIsBetter 
        ? changePercent > REGRESSION_THRESHOLD * 100
        : changePercent < -REGRESSION_THRESHOLD * 100;
      const status = isRegression ? "⚠️ REGRESSION" : "✅ OK";
      const baselineStr = baseline.value.toFixed(3);
    } else {
      lines.push(`| ${result.category} | ${result.name} | ${result.value.toFixed(3)} ${result.unit} | N/A (new) | N/A | 🆕 NEW |`);
    }
  }
  
  return lines.join("\n");
}

// CLI
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  const db = initDatabase();
  
  try {
    switch (command) {
      case "record": {
        // Record benchmark results from stdin or file
        const inputFile = args[1];
        let results: BenchmarkResult[];
        
        if (inputFile) {
          const content = readFileSync(inputFile, "utf-8");
          results = JSON.parse(content);
        } else {
          // Read from stdin
          const stdin = await new Promise<string>((resolve) => {
            let data = "";
            process.stdin.on("data", (chunk) => data += chunk);
            process.stdin.on("end", () => resolve(data));
          });
          results = JSON.parse(stdin);
        }
        
        // Validate and save
        for (const result of results) {
          const parsed = BenchmarkResultSchema.parse(result);
          saveResult(db, parsed);
          
          // Update baseline if this is a new best (for lower-is-better) or new high (for higher-is-better)
          const baseline = getBaseline(db, parsed.category, parsed.name);
          const lowerIsBetter = ["build-time", "bundle-size", "memory-usage", "startup-latency"].includes(parsed.category);
          
          if (!baseline || 
              (lowerIsBetter && parsed.value < baseline.value) ||
              (!lowerIsBetter && parsed.value > baseline.value)) {
            updateBaseline(db, parsed.category, parsed.name, parsed.value, parsed.unit, parsed.commit);
          }
        }
        
        console.error(`[Benchmark] Recorded ${results.length} results`);
        break;
      }
      
      case "check": {
        // Check for regressions against baselines
        const inputFile = args[1];
        let results: BenchmarkResult[];
        
        if (inputFile) {
          const content = readFileSync(inputFile, "utf-8");
          results = JSON.parse(content);
        } else {
          const stdin = await new Promise<string>((resolve) => {
            let data = "";
            process.stdin.on("data", (chunk) => data += chunk);
            process.stdin.on("end", () => resolve(data));
          });
          results = JSON.parse(stdin);
        }
        
        const validated = results.map(r => BenchmarkResultSchema.parse(r));
        const regressions = detectRegressions(db, validated);
        const report = generateReport(regressions, validated);
        
        console.log(report);
        
        // Exit with error code if regressions found
        const hasRegressions = regressions.some(r => r.isRegression);
        if (hasRegressions) {
          process.exitCode = 1;
        }
        break;
      }
      
      case "baseline": {
        // Show current baselines
        const stmt = db.prepare("SELECT category, name, value, unit, commit_hash as commit FROM baselines ORDER BY category, name");
        const baselines = stmt.all();
      
        console.log("# Current Baselines");
        console.log("");
        console.log("| Category | Benchmark | Value | Unit | Commit |");
        console.log("|----------|-----------|-------|------|--------|");
      
        for (const b of baselines) {
          console.log(`| ${b.category} | ${b.name} | ${b.value} | ${b.unit} | ${b.commit || "N/A"} |`);
        }
        break;
      }
      
      case "history": {
        // Show history for a benchmark
        const category = args[1];
        const name = args[2];
        
        if (!category || !name) {
          console.error("Usage: benchmark-regression history <category> <name>");
          process.exitCode = 1;
          break;
        }
        
        const history = getHistory(db, category, name);
        
        console.log(`# History: ${category} / ${name}`);
        console.log("");
        console.log("| Timestamp | Value | Commit |");
        console.log("|-----------|-------|--------|");
        
        for (const h of history) {
          const date = new Date(h.timestamp).toISOString();
          console.log(`| ${date} | ${h.value} | ${h.commit || "N/A"} |`);
        }
        break;
      }
      
      case "init": {
        // Initialize with current results as baselines
        const inputFile = args[1];
        if (!inputFile) {
          console.error("Usage: benchmark-regression init <results-file>");
          process.exitCode = 1;
          break;
        }
        
        const content = readFileSync(inputFile, "utf-8");
        const results = JSON.parse(content);
        
        for (const result of results) {
          const parsed = BenchmarkResultSchema.parse(result);
          updateBaseline(db, parsed.category, parsed.name, parsed.value, parsed.unit, parsed.commit);
        }
        
        console.error(`[Benchmark] Initialized ${results.length} baselines`);
        break;
      }
      
      default: {
        console.log(`
oh-my-agent Benchmark Regression Detection

Usage:
  benchmark-regression <command> [args]

Commands:
  record [file]     Record benchmark results (from file or stdin)
  check [file]      Check for regressions (from file or stdin), exits 1 if found
  baseline          Show current baselines
  history <cat> <name>  Show history for a benchmark
  init <file>       Initialize baselines from results file

Input format (JSON array):
[
  {
    "category": "unit-tests",
    "name": "vitest",
    "value": 1234,
    "unit": "ms",
    "metadata": {},
    "timestamp": 1234567890,
    "commit": "abc123",
    "branch": "main"
  }
]

Categories: ${CATEGORIES.join(", ")}
Threshold: ${(REGRESSION_THRESHOLD * 100).toFixed(1)}%
Database: ${DB_PATH}
`);
        break;
      }
    }
  } finally {
    db.close();
  }
}

main().catch((err) => {
  console.error("[Benchmark] Fatal error:", err);
  process.exit(1);
});
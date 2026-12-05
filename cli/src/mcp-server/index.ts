#!/usr/bin/env node
/**
 * oh-my-agent MCP Server
 * Exposes oh-my-agent skills and specialist teams to other AI agents via MCP protocol
 * Supports stdio, HTTP, SSE, and WebSocket transports
 */

import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { z } from "zod";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { WebSocketServer } from "ws";

const __filename = fileURLToPath(import.meta.url);
const __dirname = resolve(__filename, "..");

// Types
interface SkillInfo {
  name: string;
  description: string;
  category: string;
  triggers: string[];
  inputs: string[];
  outputs: string[];
  dependencies: string[];
}

interface OmaContext {
  skillsPath: string;
  projectRoot: string;
  agentRuntime: string;
}

// Global context
let omaContext: OmaContext = {
  skillsPath: "",
  projectRoot: process.cwd(),
  agentRuntime: "unknown",
};

// Skill discovery
function discoverSkills(skillsPath: string): SkillInfo[] {
  const skills: SkillInfo[] = [];
  
  if (!existsSync(skillsPath)) {
    return skills;
  }

  const skillDirs = readdirSync(skillsPath, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name);

  for (const skillDir of skillDirs) {
    const skillPath = join(skillsPath, skillDir);
    const skillMdPath = join(skillPath, "SKILL.md");
    
    if (existsSync(skillMdPath)) {
      const content = readFileSync(skillMdPath, "utf-8");
      const skill = parseSkillMarkdown(content, skillDir);
      if (skill) {
        skills.push(skill);
      }
    }
  }

  return skills;
}

function parseSkillMarkdown(content: string, dirName: string): SkillInfo | null {
  try {
    // Parse frontmatter
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (!frontmatterMatch) return null;

    const frontmatter = frontmatterMatch[1];
    const nameMatch = frontmatter.match(/name:\s*(.+)/);
    const descMatch = frontmatter.match(/description:\s*(.+)/);
    
    if (!nameMatch) return null;

    const name = nameMatch[1].trim();
    const description = descMatch ? descMatch[1].trim() : "";

    // Extract triggers from "Intent signature" or "When to use"
    const triggers: string[] = [];
    const intentMatch = content.match(/### Intent signature\n([\s\S]*?)\n###/);
    if (intentMatch) {
      const lines = intentMatch[1].split("\n").filter(l => l.trim().startsWith("-"));
      triggers.push(...lines.map(l => l.replace(/^-\s*/, "").trim()));
    }

    // Extract inputs/outputs
    const inputsMatch = content.match(/### Expected inputs\n([\s\S]*?)\n###/);
    const inputs = inputsMatch 
      ? inputsMatch[1].split("\n").filter(l => l.trim().startsWith("-")).map(l => l.replace(/^-\s*/, "").trim())
      : [];

    const outputsMatch = content.match(/### Expected outputs\n([\s\S]*?)\n###/);
    const outputs = outputsMatch
      ? outputsMatch[1].split("\n").filter(l => l.trim().startsWith("-")).map(l => l.replace(/^-\s*/, "").trim())
      : [];

    // Extract dependencies
    const depsMatch = content.match(/### Dependencies\n([\s\S]*?)\n###/);
    const dependencies = depsMatch
      ? depsMatch[1].split("\n").filter(l => l.trim().startsWith("-")).map(l => l.replace(/^-\s*/, "").trim())
      : [];

    // Determine category from name prefix
    const category = name.replace("oma-", "").split("-")[0] || "general";

    return {
      name,
      description,
      category,
      triggers,
      inputs,
      outputs,
      dependencies,
    };
  } catch {
    return null;
  }
}

// Initialize MCP server
function createOmaMcpServer(): McpServer {
  const server = new McpServer({
    name: "oh-my-agent",
    version: "1.0.0",
    description: "Agent skills and specialist teams for coding agents",
  });

  // Discover skills at startup
  const skills = discoverSkills(omaContext.skillsPath);
  console.error(`[OMA MCP] Discovered ${skills.length} skills`);

  // Resource: List all available skills
  server.resource(
    "skills://list",
    "All Available Skills",
    { mimeType: "application/json" },
    async () => {
      return {
        contents: [{
          uri: "skills://list",
          text: JSON.stringify(skills.map(s => ({
            name: s.name,
            description: s.description,
            category: s.category,
            triggers: s.triggers,
          })), null, 2),
        }],
      };
    }
  );

  // Resource: Get specific skill details
  server.resource(
    "skills://{name}",
    "Skill Details",
    { mimeType: "application/json" },
    async (uri, { name }) => {
      const skill = skills.find(s => s.name === name);
      if (!skill) {
        throw new Error(`Skill not found: ${name}`);
      }
      return {
        contents: [{
          uri: `skills://${name}`,
          text: JSON.stringify(skill, null, 2),
        }],
      };
    }
  );

  // Tool: Discover skills by category or trigger
  server.tool(
    "discover_skills",
    "Discover oh-my-agent skills by category, trigger keyword, or agent runtime",
    {
      category: z.string().optional().describe("Filter by skill category (e.g., architecture, frontend, debug)"),
      trigger: z.string().optional().describe("Filter by trigger keyword from intent signature"),
      runtime: z.string().optional().describe("Filter by agent runtime (claude, codex, cursor, etc.)"),
    },
    async ({ category, trigger, runtime }) => {
      let filtered = skills;

      if (category) {
        filtered = filtered.filter(s => s.category.toLowerCase().includes(category.toLowerCase()));
      }

      if (trigger) {
        filtered = filtered.filter(s => 
          s.triggers.some(t => t.toLowerCase().includes(trigger.toLowerCase())) ||
          s.description.toLowerCase().includes(trigger.toLowerCase())
        );
      }

      if (runtime) {
        // Filter skills compatible with the runtime
        filtered = filtered.filter(s => 
          s.dependencies.some(d => d.toLowerCase().includes(runtime.toLowerCase()))
        );
      }

      return {
        content: [{
          type: "text",
          text: JSON.stringify(filtered.map(s => ({
            name: s.name,
            description: s.description,
            category: s.category,
            triggers: s.triggers,
            inputs: s.inputs,
            outputs: s.outputs,
          })), null, 2),
        }],
      };
    }
  );

  // Tool: Get skill details with full markdown
  server.tool(
    "get_skill",
    "Get full skill definition including execution protocol and resources",
    {
      name: z.string().describe("Skill name (e.g., oma-architecture, oma-debug)"),
    },
    async ({ name }) => {
      const skill = skills.find(s => s.name === name);
      if (!skill) {
        return {
          content: [{
            type: "text",
            text: `Skill not found: ${name}. Available skills: ${skills.map(s => s.name).join(", ")}`,
          }],
          isError: true,
        };
      }

      const skillPath = join(omaContext.skillsPath, name, "SKILL.md");
      const fullContent = existsSync(skillPath) ? readFileSync(skillPath, "utf-8") : "";

      return {
        content: [{
          type: "text",
          text: fullContent || JSON.stringify(skill, null, 2),
        }],
      };
    }
  );

  // Tool: Get specialist role recommendations for a task
  server.tool(
    "recommend_specialists",
    "Get recommended specialist roles and skills for a given task description",
    {
      task: z.string().describe("Description of the task or problem"),
      context: z.string().optional().describe("Additional context about the codebase or constraints"),
    },
    async ({ task, context }) => {
      // Simple keyword-based recommendation
      const recommendations: Array<{ role: string; skill: string; reason: string }> = [];
      
      const taskLower = task.toLowerCase();
      const contextLower = (context || "").toLowerCase();

      // Architecture-related
      if (taskLower.match(/architect|boundar|service|module|system design|adr|tradeoff/)) {
        recommendations.push({
          role: "Architecture Reviewer",
          skill: "oma-architecture",
          reason: "Task involves architecture decisions, boundaries, or design tradeoffs",
        });
      }

      // Backend-related
      if (taskLower.match(/api|backend|server|database|schema|endpoint|rest|graphql/)) {
        recommendations.push({
          role: "Backend Engineer",
          skill: "oma-backend",
          reason: "Task involves API design, backend implementation, or database work",
        });
      }

      // Frontend-related
      if (taskLower.match(/frontend|ui|react|vue|svelte|component|css|design system/)) {
        recommendations.push({
          role: "Frontend Engineer",
          skill: "oma-frontend",
          reason: "Task involves UI components, frontend frameworks, or design systems",
        });
      }

      // Debug-related
      if (taskLower.match(/debug|fix|bug|error|test fail|regression|crash/)) {
        recommendations.push({
          role: "Debug Investigator",
          skill: "oma-debug",
          reason: "Task involves debugging, bug fixing, or test failures",
        });
      }

      // QA/Review-related
      if (taskLower.match(/review|audit|security|quality|accessibility|performance/)) {
        recommendations.push({
          role: "QA Reviewer",
          skill: "oma-qa",
          reason: "Task involves code review, security audit, or quality assessment",
        });
      }

      // Planning-related
      if (taskLower.match(/plan|decompose|break down|task|sprint|roadmap/)) {
        recommendations.push({
          role: "Product Manager",
          skill: "oma-pm",
          reason: "Task involves planning, task decomposition, or project management",
        });
      }

      // Database-related
      if (taskLower.match(/database|sql|query|migration|schema|orm|prisma/)) {
        recommendations.push({
          role: "Database Engineer",
          skill: "oma-db",
          reason: "Task involves database design, queries, or migrations",
        });
      }

      // Mobile-related
      if (taskLower.match(/mobile|flutter|react native|android|ios|dart|swift|kotlin/)) {
        recommendations.push({
          role: "Mobile Engineer",
          skill: "oma-mobile",
          reason: "Task involves mobile development",
        });
      }

      // DevOps/Infra-related
      if (taskLower.match(/terraform|infra|aws|azure|gcp|kubernetes|docker|ci|cd|deploy/)) {
        recommendations.push({
          role: "Infrastructure Engineer",
          skill: "oma-tf-infra",
          reason: "Task involves infrastructure, deployment, or cloud provisioning",
        });
      }

      // African domain skills
      if (taskLower.match(/mobile money|m-pesa|mtn momo|airtel money|orange money|wave|ecocash|paga|opay|flutterwave|chipper/)) {
        recommendations.push({
          role: "FinTech Engineer (African Mobile Money)",
          skill: "oma-africa-mobile-money",
          reason: "Task involves African mobile money integrations",
        });
      }

      if (taskLower.match(/fintech|payment|banking|wallet|transaction|ledger|paystack|flutterwave/)) {
        recommendations.push({
          role: "FinTech Engineer (African)",
          skill: "oma-africa-fintech",
          reason: "Task involves African FinTech integrations",
        });
      }

      if (taskLower.match(/healthcare|medical|hospital|clinic|patient|emr|ehr|dhs2|mpharma|helium/)) {
        recommendations.push({
          role: "Healthcare Engineer (African)",
          skill: "oma-africa-healthcare",
          reason: "Task involves African healthcare systems",
        });
      }

      if (taskLower.match(/agriculture|farm|crop|livestock|apollo|thrive|tractor|agritech/)) {
        recommendations.push({
          role: "Agriculture Engineer (African)",
          skill: "oma-africa-agriculture",
          reason: "Task involves African agriculture technology",
        });
      }

      if (taskLower.match(/logistics|delivery|freight|sendy|kobo360|lori|tracking|supply chain/)) {
        recommendations.push({
          role: "Logistics Engineer (African)",
          skill: "oma-africa-logistics",
          reason: "Task involves African logistics platforms",
        });
      }

      if (taskLower.match(/government|kra|ura|firs|gra|sars|ecitizen|cac|nin|ghana card|public sector/)) {
        recommendations.push({
          role: "Government Systems Engineer (African)",
          skill: "oma-africa-government",
          reason: "Task involves African government digital systems",
        });
      }

      if (taskLower.match(/education|school|learning|elearning|lms|student|teacher|curriculum/)) {
        recommendations.push({
          role: "Education Engineer (African)",
          skill: "oma-africa-education",
          reason: "Task involves African education technology",
        });
      }

      // Default: recommend full team workflow
      if (recommendations.length === 0) {
        recommendations.push({
          role: "Full Team (Parallel Workflow)",
          skill: "oma-orchestration",
          reason: "No specific domain matched; full team workflow recommended for complex tasks",
        });
      }

      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            task,
            context,
            recommendations,
            availableSkills: skills.length,
            suggestion: recommendations.length === 1 
              ? `Use ${recommendations[0].skill} for this task`
              : `Consider running /work or /ultrawork workflow with these specialists: ${recommendations.map(r => r.skill).join(", ")}`,
          }, null, 2),
        }],
      };
    }
  );

  // Tool: Get workflow recommendations
  server.tool(
    "recommend_workflow",
    "Get recommended oh-my-agent workflow for a task",
    {
      task: z.string().describe("Description of the task or goal"),
      scope: z.enum(["simple", "medium", "complex"]).optional().describe("Estimated task scope"),
    },
    async ({ task, scope }) => {
      const workflows = [
        { command: "/brainstorm", description: "Explore ideas and generate design decisions", bestFor: ["vague requirements", "early exploration", "feature ideation"] },
        { command: "/plan", description: "Create detailed implementation plan with tasks, agents, and acceptance criteria", bestFor: ["feature implementation", "refactoring", "migration"] },
        { command: "/architecture", description: "Architecture review and ADR creation", bestFor: ["system design", "boundary decisions", "tech stack choices"] },
        { command: "/design", description: "UI/UX design review and design system tokens", bestFor: ["admin screens", "dashboards", "forms", "design systems"] },
        { command: "/work", description: "Parallel team execution with PM, engineers, and QA review", bestFor: ["medium to complex features", "multi-file changes", "full-stack work"] },
        { command: "/ultrawork", description: "Five-gated phases with isolated reviews at every stage", bestFor: ["critical features", "production systems", "high-risk changes"] },
        { command: "/review", description: "QA review with ranked findings", bestFor: ["code review", "security audit", "accessibility check"] },
        { command: "/debug", description: "Debug investigation with regression test", bestFor: ["failing tests", "production bugs", "regressions"] },
        { command: "/scm", description: "Conventional commits and git operations", bestFor: ["commit preparation", "PR creation", "release"] },
        { command: "/docs", description: "Documentation verification and generation", bestFor: ["API docs", "README updates", "arch docs"] },
      ];

      const taskLower = task.toLowerCase();
      let recommended = workflows;

      // Filter by keywords
      if (taskLower.match(/idea|explore|brainstorm|concept/)) {
        recommended = workflows.filter(w => w.command === "/brainstorm");
      } else if (taskLower.match(/plan|decompose|break down/)) {
        recommended = workflows.filter(w => w.command === "/plan");
      } else if (taskLower.match(/architect|boundar|adr|design decision/)) {
        recommended = workflows.filter(w => w.command === "/architecture");
      } else if (taskLower.match(/ui|design|screen|component/)) {
        recommended = workflows.filter(w => w.command === "/design");
      } else if (taskLower.match(/review|audit|quality/)) {
        recommended = workflows.filter(w => w.command === "/review");
      } else if (taskLower.match(/debug|fix|bug|error/)) {
        recommended = workflows.filter(w => w.command === "/debug");
      } else if (taskLower.match(/commit|pr|release/)) {
        recommended = workflows.filter(w => w.command === "/scm");
      } else if (taskLower.match(/doc|readme|document/)) {
        recommended = workflows.filter(w => w.command === "/docs");
      } else if (scope === "complex" || taskLower.match(/critical|production|high risk/)) {
        recommended = workflows.filter(w => w.command === "/ultrawork");
      } else if (scope === "simple") {
        recommended = workflows.filter(w => ["/brainstorm", "/plan", "/architecture", "/design"].includes(w.command));
      } else {
        recommended = workflows.filter(w => w.command === "/work");
      }

      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            task,
            scope: scope || "auto-detected",
            recommendedWorkflows: recommended,
            allWorkflows: workflows,
            suggestion: recommended.length === 1 
              ? `Run ${recommended[0].command} for this task`
              : `Consider: ${recommended.map(w => w.command).join(", ")}`,
          }, null, 2),
        }],
      };
    }
  );

  // Tool: Get installation guide for a runtime
  server.tool(
    "get_installation_guide",
    "Get installation guide for oh-my-agent for a specific agent runtime",
    {
      runtime: z.enum(["claude", "codex", "cursor", "opencode", "antigravity", "grok", "kimi", "qwen", "kilo", "pi", "all"]).describe("Target agent runtime"),
      preset: z.enum(["All", "Fullstack", "Fullstack Web", "Fullstack Mobile", "Frontend", "Backend", "Mobile", "DevOps", "Research", "Content", "Custom"]).optional().describe("Skill preset to install"),
    },
    async ({ runtime, preset }) => {
      const guides: Record<string, string> = {
        claude: "Install via `oma install --runtime claude` or load individual skills with `bunx skills use first-fluke/oh-my-agent@oma-<skill>`",
        codex: "Install via `oma install --runtime codex` or use the Agent Plugins package emitted by `oma emit --target agent-plugin`",
        cursor: "Install via `oma install --runtime cursor` or use `@agent-name` in Cursor",
        opencode: "Install via `oma install --runtime opencode`",
        antigravity: "Install via `oma install --runtime antigravity`",
        grok: "Install via `oma install --runtime grok`",
        kimi: "Install via `oma install --runtime kimi`",
        qwen: "Install via `oma install --runtime qwen` or use the .claude-plugin marketplace.json",
        kilo: "Install via `oma install --runtime kilo`",
        pi: "Install via `oma agent spawn` for cross-vendor dispatch",
        all: "Run `oma` for interactive setup across all detected runtimes, or `oma install --preset All --yes` for non-interactive full install",
      };

      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            runtime,
            preset: preset || "All",
            guide: guides[runtime] || guides.all,
            quickStart: runtime !== "all" 
              ? `oma install --runtime ${runtime} --preset ${preset || "All"} --yes`
              : `oma install --preset ${preset || "All"} --yes`,
            skillCount: skills.length,
            note: "The installer configures hooks, workflows, MCP servers, and capability providers for the selected runtime.",
          }, null, 2),
        }],
      };
    }
  );

  return server;
}

// Transport implementations
async function startStdioTransport(server: McpServer): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[OMA MCP] stdio transport connected");
}

async function startHttpTransport(server: McpServer, port: number): Promise<void> {
  const httpServer = createServer(async (req, res) => {
    // CORS headers
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Mcp-Session-Id, MCP-Protocol-Version");
    
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    // Streamable HTTP transport
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => crypto.randomUUID(),
    });

    await server.connect(transport);
    
    // Handle the request
    await transport.handleRequest(req, res);
  });

  httpServer.listen(port, () => {
    console.error(`[OMA MCP] HTTP transport listening on http://localhost:${port}/mcp`);
  });

  // Graceful shutdown
  process.on("SIGINT", async () => {
    await server.close();
    httpServer.close();
    process.exit(0);
  });
}

async function startSseTransport(server: McpServer, port: number): Promise<void> {
  const httpServer = createServer(async (req, res) => {
    // CORS headers
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Mcp-Session-Id, MCP-Protocol-Version");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const transport = new SSEServerTransport("/mcp/message", res);
    await server.connect(transport);
  });

  httpServer.listen(port, () => {
    console.error(`[OMA MCP] SSE transport listening on http://localhost:${port}/mcp/sse`);
  });

  process.on("SIGINT", async () => {
    await server.close();
    httpServer.close();
    process.exit(0);
  });
}

// Multi-transport server
async function startMultiTransport(
  server: McpServer,
  options: {
    stdio?: boolean;
    http?: number;
    sse?: number;
  }
): Promise<void> {
  const promises: Promise<void>[] = [];

  if (options.stdio) {
    promises.push(startStdioTransport(server));
  }

  if (options.http) {
    promises.push(startHttpTransport(server, options.http));
  }

  if (options.sse) {
    promises.push(startSseTransport(server, options.sse));
  }

  if (promises.length === 0) {
    // Default to stdio
    await startStdioTransport(server);
  } else {
    await Promise.all(promises);
  }
}

// CLI entry point
async function main() {
  const args = process.argv.slice(2);

  // Parse arguments
  const options = {
    stdio: args.includes("--stdio"),
    http: args.includes("--http") ? parseInt(args[args.indexOf("--http") + 1] || "3000") : undefined,
    sse: args.includes("--sse") ? parseInt(args[args.indexOf("--sse") + 1] || "3001") : undefined,
    skillsPath: args.includes("--skills-path") ? args[args.indexOf("--skills-path") + 1] : undefined,
    projectRoot: args.includes("--project-root") ? args[args.indexOf("--project-root") + 1] : undefined,
    agentRuntime: args.includes("--runtime") ? args[args.indexOf("--runtime") + 1] : "unknown",
    help: args.includes("--help") || args.includes("-h"),
  };

  if (options.help) {
    console.log(`
oh-my-agent MCP Server

Usage:
  oma mcp-server [options]

Transports:
  --stdio                    Start stdio transport (default if no other transport specified)
  --http [port]              Start HTTP/Streamable transport (default port: 3000)
  --sse [port]               Start SSE transport (default port: 3001)

Configuration:
  --skills-path <path>       Path to .agents/skills directory (default: auto-detect)
  --project-root <path>      Project root directory (default: current working directory)
  --runtime <name>           Agent runtime identifier (default: unknown)

Examples:
  # Stdio only (for direct agent integration)
  oma mcp-server --stdio

  # HTTP + SSE (for remote access)
  oma mcp-server --http 3000 --sse 3001

  # All transports
  oma mcp-server --stdio --http 3000 --sse 3001

  # Custom skills path
  oma mcp-server --stdio --skills-path /path/to/.agents/skills
`);
    process.exit(0);
  }

  // Auto-detect skills path
  if (options.skillsPath) {
    omaContext.skillsPath = resolve(options.skillsPath);
  } else {
    // Try common locations
    const possiblePaths = [
      join(process.cwd(), ".agents", "skills"),
      join(process.cwd(), "..", ".agents", "skills"),
      join(__dirname, "..", "..", "..", "skills"), // From cli/src/mcp-server
      join(__dirname, "..", "..", "skills"), // From cli
    ];

    for (const path of possiblePaths) {
      if (existsSync(path)) {
        omaContext.skillsPath = path;
        break;
      }
    }

    if (!omaContext.skillsPath) {
      omaContext.skillsPath = join(process.cwd(), ".agents", "skills");
    }
  }

  if (options.projectRoot) {
    omaContext.projectRoot = resolve(options.projectRoot);
  }

  omaContext.agentRuntime = options.agentRuntime;

  console.error(`[OMA MCP] Starting with skills path: ${omaContext.skillsPath}`);
  console.error(`[OMA MCP] Project root: ${omaContext.projectRoot}`);
  console.error(`[OMA MCP] Agent runtime: ${omaContext.agentRuntime}`);

  const server = createOmaMcpServer();
  await startMultiTransport(server, options);
}

main().catch((err) => {
  console.error("[OMA MCP] Fatal error:", err);
  process.exit(1);
});
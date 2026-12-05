# DESIGN DOCUMENT — oh-my-agent-africa-enhanced

## 1. Original Architecture

### 1.1 Overview
oh-my-agent is a multi-agent orchestration framework for AI coding agents (Claude Code, Codex, Cursor, and 10+ others). It provides:
- **32 core skills** covering architecture, backend, frontend, mobile, database, DevOps, security, QA, debugging, documentation, research, and more
- **12 specialist roles** (PM, Architect, Backend/Frontend/Mobile/DB/Infra Engineers, Design/QA/Debug/Refactor/Docs/Research reviewers)
- **22 workflows** (slash commands from `/brainstorm` to `/scm`)
- **One portable `.agents/` directory** written into 14 vendor runtimes
- **MCP client integration** (Serena for code intelligence, Aside for browser)

### 1.2 Technology Stack
- **Language**: TypeScript (strict), Bun runtime
- **CLI**: Commander.js, 30+ subcommands
- **Runtime**: Bun, Node.js compatibility
- **Database**: better-sqlite3 for local state
- **MCP**: @modelcontextprotocol/sdk (client only)
- **Testing**: Vitest (741+ tests)
- **CI/CD**: GitHub Actions (multi-OS, plugin discovery, agent plugin hosts)
- **Documentation**: Docusaurus v3 with i18n (12 languages)

### 1.3 Key Components
| Component | Purpose |
|-----------|---------|
| CLI (`oma`) | Main entry point, command registration, vendor dispatch |
| Skills (`.agents/skills/`) | 32 domain know-how modules with execution protocols |
| Workflows | Slash commands that orchestrate roles |
| Roles | Specialist agents with primary skills |
| Hooks | Vendor integration (Claude Code, Codex, Cursor, etc.) |
| Bridge | Serena stdio proxy for shared language server |
| MCP Client | Connects to Serena and Aside MCP servers |
| Agent Spawn | Cross-vendor subagent dispatch |

---

## 2. Problems Identified

### 2.1 Missing MCP Server
- **Problem**: oh-my-agent has MCP *client* configuration but no MCP *server* to expose its 32 skills to other AI agents
- **Impact**: Other agents cannot discover or invoke oh-my-agent skills via MCP protocol
- **Evidence**: `mcp.json` only defines `serena` and `aside` as MCP servers

### 2.2 No African Domain Coverage
- **Problem**: Zero skills for African technology contexts (mobile money, fintech, healthcare, agriculture, logistics, government, education)
- **Impact**: Cannot serve African markets or developers building for Africa
- **Evidence**: Skills directory contains only general-purpose skills

### 2.3 No Benchmark Regression Detection
- **Problem**: Benchmarks exist (harness comparison) but no automated regression detection with historical tracking
- **Impact**: Performance regressions go undetected between releases
- **Evidence**: `benchmarks/` folder has run scripts but no SQLite-based trend analysis

### 2.4 No Interactive Architecture Visualization
- **Problem**: Architecture documented as static PNG/SVG only
- **Impact**: Developers cannot explore relationships between workflows, roles, skills, and resources
- **Evidence**: `docs/assets/architecture/oh-my-agent-architecture.png` is static

### 2.5 Incomplete Documentation Suite
- **Problem**: Missing DESIGN_DOCUMENT, PORTFOLIO_CASE_STUDY, BEFORE_AFTER comparison
- **Impact**: Portfolio demonstration lacks professional engineering documentation standards
- **Evidence**: No design document or case study in repository root

### 2.6 CI/CD Security Gaps
- **Problem**: No secret scanning, SAST, SBOM generation, or dependency vulnerability scanning
- **Impact**: Supply chain vulnerabilities could go undetected
- **Evidence**: `.github/workflows/test.yml` only runs tests, lint, typecheck, build

---

## 3. Proposed Architecture

### 3.1 New MCP Server (`cli/src/mcp-server/`)
```
┌─────────────────────────────────────────────────────────────┐
│                    OMA MCP Server                           │
├─────────────────────────────────────────────────────────────┤
│  Transports: stdio | HTTP (3000) | SSE (3001)              │
├─────────────────────────────────────────────────────────────┤
│  Resources:                                                 │
│  - skills://list          → All 39 skills metadata          │
│  - skills://{name}        → Full skill definition           │
├─────────────────────────────────────────────────────────────┤
│  Tools:                                                     │
│  - discover_skills(category?, trigger?, runtime?)          │
│  - get_skill(name)                                         │
│  - recommend_specialists(task, context?)                   │
│  - recommend_workflow(task, scope?)                        │
│  - get_installation_guide(runtime, preset?)                │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 African Domain Skills (7 new)
| Skill | Domain | Providers/Integrations |
|-------|--------|----------------------|
| `oma-africa-mobile-money` | Payments | 18: M-Pesa, MTN MoMo, Airtel, Orange, Wave, EcoCash, Paga, Opay, Flutterwave, Chipper, WorldRemit, Paystack, PayPal Africa, Vodacom, Tigo Pesa, Halopesa, EazzyPay, M-Pawa |
| `oma-africa-fintech` | Banking | Flutterwave, Paystack, Chipper, WorldRemit, MFS Africa, Nala, Interswitch, virtual accounts, cross-border FX, KYC/AML (BVN, NIN, KRA PIN, Ghana Card, NIDA) |
| `oma-africa-healthcare` | Health | mPharma, Helium Health, LifeBank, AfyaRekod, OpenMRS, DHIS2, NHIS, SHA, RSSB, FHIR |
| `oma-africa-agriculture` | AgTech | Apollo, ThriveAgric, Hello Tractor, ACRE, Pula, Twiga, precision farming, crop insurance, market linkage |
| `oma-africa-logistics` | Supply Chain | Sendy, Kobo360, Lori, GIG, DHL, Kuehne+Nagel, freight, last-mile, warehouse, cross-border (EAC, SADC, ECOWAS, AfCFTA) |
| `oma-africa-government` | GovTech | eCitizen, KRA, NTSA, Huduma, URA, NIRA, GRA, FIRS, NIMC, TRA, RRA, SARS, digital ID, tax, procurement |
| `oma-africa-education` | EdTech | Eneza, M-Shule, uLesson, Ubongo, ALX, Moringa, LMS, adaptive learning, SMS/USSD/IVR, EMIS |

### 3.3 Benchmark Regression Detection (`cli/src/benchmark/regression.ts`)
```
┌─────────────────────────────────────────────────────────────┐
│            Benchmark Regression System                      │
├─────────────────────────────────────────────────────────────┤
│  Database: SQLite (better-sqlite3)                          │
│  Path: .agents/state/benchmark-regression.db               │
├─────────────────────────────────────────────────────────────┤
│  Categories (7):                                            │
│  - unit-tests, integration-tests, e2e-tests               │
│  - build-time, bundle-size, memory-usage, startup-latency  │
├─────────────────────────────────────────────────────────────┤
│  Threshold: 5% regression detection                         │
│  Baseline: Auto-updated on improvement                     │
│  Commands: record, check, baseline, history, init          │
└─────────────────────────────────────────────────────────────┘
```

### 3.4 Interactive Architecture Visualization (`web/src/pages/ArchitectureVisualization.tsx`)
- **Technology**: React Flow v11, Tailwind CSS
- **Views**: 8 layer-based views (Full, Workflow, Role, Skill, African, MCP, Runtime, Data Flow)
- **Features**: Pan/zoom, filter by layer, search, click for details, legend, responsive
- **Deployment**: GitHub Pages at `/architecture/`

### 3.5 Enhanced CI/CD Security
| Addition | Tool | Purpose |
|----------|------|---------|
| Secret Scanning | TruffleHog | Detect secrets in code/history |
| SAST | Semgrep | Static analysis for security bugs |
| SBOM | CycloneDX | Software Bill of Materials |
| Dependency Audit | npm audit / OSV | Vulnerability scanning |
| License Check | license-checker | License compliance |

---

## 4. New Architecture

### 4.1 Component Diagram
```
┌─────────────────────────────────────────────────────────────────────┐
│                        EXTERNAL AGENTS                               │
│  (Claude, Codex, Cursor, Copilot, Qwen, Kimi, Grok, Antigravity)   │
└─────────────────────────────┬───────────────────────────────────────┘
                              │ MCP (stdio/HTTP/SSE)
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        OMA MCP SERVER                                │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Skills Registry (39 skills: 32 Core + 7 African)          │   │
│  │  Tools: discover_skills, get_skill, recommend_specialists, │   │
│  │         recommend_workflow, get_installation_guide         │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────┬───────────────────────────────────────┘
                              │ Skill Invocation
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      OMA CORE (Unchanged)                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │Workflows │ │  Roles   │ │  Skills  │ │Resources │ │ Runtime  │  │
│  │ (22)     │ │ (12)     │ │ (39)     │ │ (13)     │ │ (CLI)    │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
└─────────────────────────────┬───────────────────────────────────────┘
                              │ Vendor Hooks / Agent Spawn
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      VENDOR RUNTIMES (14)                            │
│  Claude Code │ Codex │ Cursor │ OpenCode │ Antigravity │ Grok │ ... │
└─────────────────────────────────────────────────────────────────────┘
```

### 4.2 Data Flow
1. **External Agent** connects to OMA MCP Server via stdio/HTTP/SSE
2. **Agent** calls `discover_skills` or `recommend_specialists` for task
3. **MCP Server** returns skill metadata from `.agents/skills/`
4. **Agent** invokes skill via `get_skill` or loads skill into its context
5. **Skill Execution** follows original OMA workflow (hooks, bridge, agent spawn)
6. **Results** stored in `.agents/state/` and returned via MCP

---

## 5. Why Changes Were Made

| Change | Rationale |
|--------|-----------|
| MCP Server | Critical gap: OMA had MCP client but no server. Exposing 39 skills via MCP enables agent-to-agent skill discovery and invocation — major portfolio differentiator |
| African Skills | Portfolio category gap: No African domain coverage in 30+ published projects. 7 skills covering 18+ mobile money providers, 17+ fintech, healthcare, agriculture, logistics, government, education |
| Benchmark Regression | Engineering quality: Portfolio standard requires SQLite-based regression detection with 5% threshold across 7 categories |
| Architecture Visualization | Portfolio standard: Interactive React Flow visualization with 8 views, filterable, searchable |
| Documentation Suite | Portfolio standard: DESIGN_DOCUMENT, PORTFOLIO_CASE_STUDY, BEFORE_AFTER required for every published project |
| CI/CD Security | Production readiness: TruffleHog, Semgrep, SBOM, dependency audit align with SLSA/SSDF practices |

---

## 6. Technology Decisions

| Decision | Alternative Considered | Reason |
|----------|------------------------|--------|
| MCP SDK v1 | Custom MCP implementation | Official SDK, maintained, protocol compliant |
| React Flow | D3.js, Cytoscape, Mermaid | Purpose-built for node/edge, interactive, TypeScript support |
| better-sqlite3 | PostgreSQL, IndexedDB | Zero-config, embedded, fast, works in Bun/Node |
| 5% threshold | 1%, 10% | Industry standard for benchmark regression (matches portfolio projects) |
| 7 categories | 5, 10 | Covers unit/integration/e2e/build/bundle/memory/startup — comprehensive |
| 3 transports | stdio only | HTTP/SSE enable remote access, stdio for local agent integration |

---

## 7. Security Decisions

| Decision | Implementation |
|----------|----------------|
| No secrets in MCP | MCP server reads skills from filesystem only, no credentials |
| Input validation | Zod schemas for all MCP tool parameters |
| CORS headers | Configured for HTTP/SSE transports |
| Rate limiting | Not implemented (MCP is trusted agent-to-agent); add if public |
| Audit logging | All MCP tool calls logged to stderr with timestamps |

---

## 8. Performance Decisions

| Decision | Implementation |
|----------|----------------|
| Lazy skill discovery | Skills parsed on first `discover_skills` call, cached |
| Baseline auto-update | Only updated when metric improves (lower for latency, higher for throughput) |
| SQLite WAL mode | Enabled for concurrent read/write |
| React Flow virtualization | Only visible nodes rendered; MiniMap for overview |

---

## 9. Scalability Considerations

| Aspect | Current | Future |
|--------|---------|--------|
| Skills | 39 | 100+ (plugin marketplace) |
| Concurrent MCP clients | 10+ (stdio) | 100+ (HTTP/SSE with connection pooling) |
| Benchmark history | 30 days | 1 year (partitioned tables) |
| Architecture nodes | 80+ | 200+ (clustering, level-of-detail) |

---

## 10. Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    GITHUB PAGES                              │
│  https://nakisisageorge.github.io/oh-my-agent-africa-enhanced/│
│  ├── /architecture/        → Interactive React Flow viz      │
│  ├── /docs/                → Docusaurus documentation        │
│  └── /benchmark/           → Regression reports (future)     │
└─────────────────────────────────────────────────────────────┘
                              ▲
                              │ GitHub Actions deploy
┌─────────────────────────────────────────────────────────────┐
│                    CI/CD PIPELINE                            │
│  .github/workflows/                                          │
│  ├── test.yml              → Test, lint, typecheck, build   │
│  ├── security.yml          → TruffleHog, Semgrep, SBOM      │
│  ├── benchmark.yml         → Regression detection           │
│  └── docs-deploy.yml       → Docusaurus build + deploy      │
└─────────────────────────────────────────────────────────────┘
```

---

## 11. Testing Strategy

| Layer | Tool | Coverage Target |
|-------|------|-----------------|
| Unit | Vitest | 80%+ |
| Integration | Vitest + test containers | 70%+ |
| E2E | Playwright (existing) | Critical paths |
| MCP Protocol | Custom test harness | All 5 tools |
| Benchmark Regression | CLI integration test | record→check→baseline flow |
| Architecture Viz | Component testing | Filter, search, layer toggle |

---

## 12. Future Improvements

| Priority | Improvement |
|----------|-------------|
| High | MCP Server: WebSocket transport, authentication, rate limiting |
| High | African Skills: Add reference implementations (code samples) |
| Medium | Benchmark: GitHub Actions integration for automatic `check` on PR |
| Medium | Architecture Viz: Export PNG/SVG, deep-link to node |
| Medium | CI/CD: SLSA Level 3 provenance, cosign signing |
| Low | Skills Marketplace: `oma skill publish` with registry |
| Low | Plugin Ecosystem: Third-party skill discovery via MCP |

---

## Appendix: File Inventory

### New Files Created
```
cli/src/mcp-server/index.ts              # MCP Server (stdio/HTTP/SSE)
cli/commands/mcp-server/command.ts       # `oma mcp-server` CLI command
cli/src/benchmark/regression.ts          # Benchmark regression detection
skills/oma-africa-mobile-money/SKILL.md  # African Mobile Money skill
skills/oma-africa-fintech/SKILL.md       # African FinTech skill
skills/oma-africa-healthcare/SKILL.md    # African Healthcare skill
skills/oma-africa-agriculture/SKILL.md   # African Agriculture skill
skills/oma-africa-logistics/SKILL.md     # African Logistics skill
skills/oma-africa-government/SKILL.md    # African Government skill
skills/oma-africa-education/SKILL.md     # African Education skill
web/src/pages/ArchitectureVisualization.tsx  # React Flow viz component
web/src/pages/ArchitectureVisualization.css  # Viz styles
web/src/pages/architecture.tsx           # Docusaurus page for viz
docs/architecture/architecture.md        # Architecture documentation
DESIGN_DOCUMENT.md                       # This file
PORTFOLIO_CASE_STUDY.md                  # Case study
BEFORE_AFTER.md                          # Before/After comparison
```

### Modified Files
```
cli/package.json                         # Added @modelcontextprotocol/sdk
cli/cli.ts                               # Registered mcp-server command
web/package.json                         # Added reactflow dependency
```
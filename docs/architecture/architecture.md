---
# Architecture Visualization - oh-my-agent
# This file describes the architecture for the interactive React Flow visualization
# The actual implementation is in web/src/pages/ArchitectureVisualization.tsx
---

# oh-my-agent Architecture Visualization

## Overview
Interactive architecture visualization for oh-my-agent showing the 6+1 layer harness architecture:
- Layer 1: Workflows (slash commands)
- Layer 2: Roles (specialist agents)
- Layer 3: Skills (domain know-how)
- Layer 4: Resources (prompts, templates, protocols)
- Layer 5: Runtime (CLI, hooks, bridges)
- Layer 6: Integrations (vendors, MCP, plugins)
- Layer 7: Memory/State (Serena, AgentMemory, local)

## Nodes

### Workflows Layer
- brainstorm: `/brainstorm` - Explore ideas, generate design decisions
- plan: `/plan` - Create implementation plans with tasks, agents, criteria
- architecture: `/architecture` - Architecture review and ADR creation
- design: `/design` - UI/UX design review and design system tokens
- work: `/work` - Parallel team execution with PM, engineers, QA
- ultrawork: `/ultrawork` - Five-gated phases with isolated reviews
- review: `/review` - QA review with ranked findings
- debug: `/debug` - Debug investigation with regression test
- scm: `/scm` - Conventional commits and git operations
- docs: `/docs` - Documentation verification and generation

### Roles Layer
- pm-planner: Product Manager - oma-pm skill
- architecture-reviewer: Architect - oma-architecture skill
- backend-engineer: Backend Engineer - oma-backend skill
- frontend-engineer: Frontend Engineer - oma-frontend + oma-design skills
- mobile-engineer: Mobile Engineer - oma-mobile skill
- db-engineer: Database Engineer - oma-db skill
- tf-infra-engineer: Infra Engineer - oma-tf-infra skill
- design-reviewer: Design Reviewer - oma-design skill
- qa-reviewer: QA Reviewer - oma-qa skill
- debug-investigator: Debugger - oma-debug skill
- refactor-engineer: Refactorer - oma-refactor skill
- docs-curator: Docs Curator - oma-docs skill
- research-explorer: Researcher - oma-search, oma-market, oma-scholar skills

### Skills Layer (32 skills)
- oma-architecture: Architecture decisions and ADRs
- oma-brainstorm: Idea exploration and design decisions
- oma-pm: Planning and task decomposition
- oma-frontend: Frontend development (React, Vue, Svelte, etc.)
- oma-backend: Backend API development
- oma-db: Database design and queries
- oma-mobile: Mobile development (Flutter, React Native)
- oma-tf-infra: Terraform infrastructure
- oma-design: UI/UX design review
- oma-qa: Code review and quality assessment
- oma-debug: Debugging and regression tests
- oma-refactor: Behavior-preserving refactoring
- oma-docs: Documentation curation
- oma-search: Web search and research
- oma-market: Market research
- oma-scholar: Academic research
- oma-orchestration: Multi-agent orchestration
- oma-dev-workflow: Development workflow automation
- oma-scm: Git/SCM operations
- oma-security: Security review
- oma-observability: Monitoring and observability
- oma-explanation: Code explanation
- oma-recap: Session recaps
- oma-skill-creation: Skill authoring
- oma-translation: Localization
- oma-academic-writing: Academic writing
- oma-hwp: HWP document processing
- oma-pdf: PDF processing
- oma-image: Image generation
- oma-slide: Slide deck creation
- oma-video: Video generation
- oma-voice: Voice synthesis
- oma-unslop: Copy review

### African Domain Skills (7 new)
- oma-africa-mobile-money: M-Pesa, MTN MoMo, Airtel, Orange, Wave, EcoCash, Paga, Opay, Flutterwave, Chipper, WorldRemit, Paystack (18 providers)
- oma-africa-fintech: Flutterwave, Paystack, Chipper, WorldRemit, MFS Africa, Nala, Interswitch, virtual accounts, cross-border FX, KYC/AML
- oma-africa-healthcare: mPharma, Helium Health, LifeBank, AfyaRekod, OpenMRS, DHIS2, NHIS, SHA, RSSB, FHIR
- oma-africa-agriculture: Apollo, ThriveAgric, Hello Tractor, ACRE, Pula, Twiga, precision farming, crop insurance, market linkage
- oma-africa-logistics: Sendy, Kobo360, Lori, GIG, DHL, Kuehne+Nagel, freight, last-mile, warehouse, cross-border
- oma-africa-government: eCitizen, KRA, NTSA, Huduma, URA, NIRA, GRA, FIRS, NIMC, TRA, RRA, SARS, digital ID, tax, procurement
- oma-africa-education: Eneza, M-Shule, uLesson, Ubongo, ALX, Moringa, Andela, LMS, adaptive learning, SMS/USSD/IVR, EMIS

### Resources Layer
- execution-protocol.md: Canonical workflow steps
- methodology-selection.md: Diagnostic/Recommendation/Design-Twice/ATAM/CBAM/ADR modes
- stakeholder-synthesis.md: Cross-cutting consultation protocol
- output-templates.md: Artifact shapes (ADR, recommendation, comparison)
- checklist.md: Pre-handoff quality checks
- api-evolution.md: Versioning, deprecation, lifecycle patterns
- migration-patterns.md: Strangler fig, branch by abstraction, expand-contract
- code-intelligence.md: Code search, navigation, symbols, references
- context-loading.md: Project context loading strategies
- difficulty-guide.md: Task decomposition by complexity
- clarification-protocol.md: When and how to clarify
- quality-principles.md: Engineering quality standards
- diagram-engine.md: Archify, Mermaid, stack-diagram routes

### Runtime Layer
- CLI: oma command with 30+ subcommands
- Hooks: oma-hook.sh for vendor integration
- Bridge: Serena stdio proxy for MCP
- MCP Server: New - exposes skills via stdio, HTTP, SSE
- Agent Spawn: Cross-vendor subagent dispatch
- Skill Injector: Dynamic skill loading

### Integrations Layer
- Vendors: Claude Code, Codex, Cursor, OpenCode, Antigravity, Grok, Kimi, Qwen, Kilo, Pi, Hermes, ZCode
- MCP: Serena (code intelligence), Aside (browser), Custom OMA MCP Server
- Plugins: Copilot, Qwen Code, Kiro, Agent Plugins 1.0
- CI/CD: GitHub Actions (test, build, plugin discovery, agent plugin hosts)

### Memory/State Layer
- Serena: Shared language server daemon per project/context
- AgentMemory: Semantic memory service (launchd/systemd/Task Scheduler)
- Local State: .agents/state/ for run results, artifacts, logs
- Project Context: .serena/, .agents/oma-context/

## Edges (Data Flow)
- Workflows → Roles: Each workflow invokes specific roles
- Roles → Skills: Each role carries primary skills, loads others dynamically
- Skills → Resources: Skills reference resources for execution
- Runtime → Integrations: CLI bridges to vendor runtimes
- Integrations → MCP: Vendor MCP clients connect to servers
- Memory → All: State persisted across sessions

## Views
1. **Full Architecture**: All layers and connections
2. **Workflow Focus**: Workflows and their role invocations
3. **Role Focus**: Roles and their skill dependencies
4. **Skill Catalog**: All 39 skills grouped by category
5. **African Domain**: 7 African skills and their integrations
6. **MCP Flow**: MCP server, clients, and exposed tools
7. **Runtime**: CLI, hooks, bridges, agent spawn
8. **Data Flow**: How a task flows through the system

## Interactive Features
- Pan/zoom canvas
- Click node for details (description, file paths, related skills)
- Filter by layer/category
- Search nodes
- Highlight path from workflow to skill
- Expand/collapse layers
- Export as PNG/SVG
- Responsive for mobile/desktop

## Implementation
- React Flow for canvas
- Tailwind for styling
- TypeScript for type safety
- Deployed to GitHub Pages via docs-deploy.yml
- Accessible at: https://nakisisageorge.github.io/oh-my-agent-africa-enhanced/architecture/
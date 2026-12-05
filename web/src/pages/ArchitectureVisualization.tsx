import React, { useState, useMemo, useCallback } from "react";
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  Panel,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  MarkerType,
  NodeTypes,
  EdgeTypes,
  Handle,
  Position,
} from "reactflow";
import "reactflow/dist/style.css";

import "./ArchitectureVisualization.css";

// Types
interface ArchitectureNodeData {
  label: string;
  description: string;
  layer: string;
  category: string;
  files?: string[];
  skills?: string[];
  url?: string;
}

type ArchitectureNode = Node<ArchitectureNodeData, "architecture">;
type ArchitectureEdge = Edge;

// Layer configuration
const LAYERS = [
  { id: "workflows", label: "Workflows (Slash Commands)", color: "#7C3AED", order: 1 },
  { id: "roles", label: "Roles (Specialist Agents)", color: "#EC4899", order: 2 },
  { id: "skills", label: "Skills (Domain Know-How)", color: "#0891B2", order: 3 },
  { id: "african-skills", label: "African Domain Skills", color: "#10B981", order: 4 },
  { id: "resources", label: "Resources (Prompts, Templates)", color: "#F59E0B", order: 5 },
  { id: "runtime", label: "Runtime (CLI, Hooks, Bridges)", color: "#EF4444", order: 6 },
  { id: "integrations", label: "Integrations (Vendors, MCP)", color: "#6366F1", order: 7 },
  { id: "memory", label: "Memory/State", color: "#84CC16", order: 8 },
] as const;

type LayerId = (typeof LAYERS)[number]["id"];

// Node data - comprehensive architecture
const NODE_DATA: ArchitectureNodeData[] = [
  // Workflows Layer
  { id: "brainstorm", label: "/brainstorm", description: "Explore ideas, generate design decisions", layer: "workflows", category: "workflow", files: ["docs/decisions/"] },
  { id: "plan", label: "/plan", description: "Create implementation plans with tasks, agents, criteria", layer: "workflows", category: "workflow", files: ["docs/plans/work/"] },
  { id: "architecture", label: "/architecture", description: "Architecture review and ADR creation", layer: "workflows", category: "workflow", files: ["docs/decisions/", ".agents/results/architecture/"] },
  { id: "design", label: "/design", description: "UI/UX design review and design system tokens", layer: "workflows", category: "workflow", files: ["DESIGN.md", "docs/design-tokens/"] },
  { id: "work", label: "/work", description: "Parallel team execution with PM, engineers, QA", layer: "workflows", category: "workflow" },
  { id: "ultrawork", label: "/ultrawork", description: "Five-gated phases with isolated reviews", layer: "workflows", category: "workflow" },
  { id: "review", label: "/review", description: "QA review with ranked findings", layer: "workflows", category: "workflow", files: [".agents/results/reviews/"] },
  { id: "debug", label: "/debug", description: "Debug investigation with regression test", layer: "workflows", category: "workflow", files: [".agents/results/bugs/"] },
  { id: "scm", label: "/scm", description: "Conventional commits and git operations", layer: "workflows", category: "workflow" },
  { id: "docs", label: "/docs", description: "Documentation verification and generation", layer: "workflows", category: "workflow", files: ["docs/generated/"] },

  // Roles Layer
  { id: "pm-planner", label: "PM Planner", description: "Product Manager - oma-pm skill", layer: "roles", category: "role", skills: ["oma-pm"] },
  { id: "architecture-reviewer", label: "Architecture Reviewer", description: "Architect - oma-architecture skill", layer: "roles", category: "role", skills: ["oma-architecture"] },
  { id: "backend-engineer", label: "Backend Engineer", description: "Backend Engineer - oma-backend skill", layer: "roles", category: "role", skills: ["oma-backend"] },
  { id: "frontend-engineer", label: "Frontend Engineer", description: "Frontend Engineer - oma-frontend + oma-design", layer: "roles", category: "role", skills: ["oma-frontend", "oma-design"] },
  { id: "mobile-engineer", label: "Mobile Engineer", description: "Mobile Engineer - oma-mobile skill", layer: "roles", category: "role", skills: ["oma-mobile"] },
  { id: "db-engineer", label: "DB Engineer", description: "Database Engineer - oma-db skill", layer: "roles", category: "role", skills: ["oma-db"] },
  { id: "tf-infra-engineer", label: "Infra Engineer", description: "Infra Engineer - oma-tf-infra skill", layer: "roles", category: "role", skills: ["oma-tf-infra"] },
  { id: "design-reviewer", label: "Design Reviewer", description: "Design Reviewer - oma-design skill", layer: "roles", category: "role", skills: ["oma-design"] },
  { id: "qa-reviewer", label: "QA Reviewer", description: "QA Reviewer - oma-qa skill", layer: "roles", category: "role", skills: ["oma-qa"] },
  { id: "debug-investigator", label: "Debug Investigator", description: "Debugger - oma-debug skill", layer: "roles", category: "role", skills: ["oma-debug"] },
  { id: "refactor-engineer", label: "Refactor Engineer", description: "Refactorer - oma-refactor skill", layer: "roles", category: "role", skills: ["oma-refactor"] },
  { id: "docs-curator", label: "Docs Curator", description: "Docs Curator - oma-docs skill", layer: "roles", category: "role", skills: ["oma-docs"] },
  { id: "research-explorer", label: "Research Explorer", description: "Researcher - oma-search, oma-market, oma-scholar", layer: "roles", category: "role", skills: ["oma-search", "oma-market", "oma-scholar"] },

  // Skills Layer (core 32)
  { id: "oma-architecture", label: "oma-architecture", description: "Architecture decisions and ADRs", layer: "skills", category: "skill", files: ["skills/oma-architecture/"] },
  { id: "oma-brainstorm", label: "oma-brainstorm", description: "Idea exploration and design decisions", layer: "skills", category: "skill", files: ["skills/oma-brainstorm/"] },
  { id: "oma-pm", label: "oma-pm", description: "Planning and task decomposition", layer: "skills", category: "skill", files: ["skills/oma-pm/"] },
  { id: "oma-frontend", label: "oma-frontend", description: "Frontend development (React, Vue, Svelte)", layer: "skills", category: "skill", files: ["skills/oma-frontend/"] },
  { id: "oma-backend", label: "oma-backend", description: "Backend API development", layer: "skills", category: "skill", files: ["skills/oma-backend/"] },
  { id: "oma-db", label: "oma-db", description: "Database design and queries", layer: "skills", category: "skill", files: ["skills/oma-db/"] },
  { id: "oma-mobile", label: "oma-mobile", description: "Mobile development (Flutter, React Native)", layer: "skills", category: "skill", files: ["skills/oma-mobile/"] },
  { id: "oma-tf-infra", label: "oma-tf-infra", description: "Terraform infrastructure", layer: "skills", category: "skill", files: ["skills/oma-tf-infra/"] },
  { id: "oma-design", label: "oma-design", description: "UI/UX design review", layer: "skills", category: "skill", files: ["skills/oma-design/"] },
  { id: "oma-qa", label: "oma-qa", description: "Code review and quality assessment", layer: "skills", category: "skill", files: ["skills/oma-qa/"] },
  { id: "oma-debug", label: "oma-debug", description: "Debugging and regression tests", layer: "skills", category: "skill", files: ["skills/oma-debug/"] },
  { id: "oma-refactor", label: "oma-refactor", description: "Behavior-preserving refactoring", layer: "skills", category: "skill", files: ["skills/oma-refactor/"] },
  { id: "oma-docs", label: "oma-docs", description: "Documentation curation", layer: "skills", category: "skill", files: ["skills/oma-docs/"] },
  { id: "oma-search", label: "oma-search", description: "Web search and research", layer: "skills", category: "skill", files: ["skills/oma-search/"] },
  { id: "oma-market", label: "oma-market", description: "Market research", layer: "skills", category: "skill", files: ["skills/oma-market/"] },
  { id: "oma-scholar", label: "oma-scholar", description: "Academic research", layer: "skills", category: "skill", files: ["skills/oma-scholar/"] },
  { id: "oma-orchestration", label: "oma-orchestration", description: "Multi-agent orchestration", layer: "skills", category: "skill", files: ["skills/oma-orchestration/"] },
  { id: "oma-dev-workflow", label: "oma-dev-workflow", description: "Development workflow automation", layer: "skills", category: "skill", files: ["skills/oma-dev-workflow/"] },
  { id: "oma-scm", label: "oma-scm", description: "Git/SCM operations", layer: "skills", category: "skill", files: ["skills/oma-scm/"] },
  { id: "oma-security", label: "oma-security", description: "Security review", layer: "skills", category: "skill", files: ["skills/oma-security/"] },
  { id: "oma-observability", label: "oma-observability", description: "Monitoring and observability", layer: "skills", category: "skill", files: ["skills/oma-observability/"] },
  { id: "oma-explanation", label: "oma-explanation", description: "Code explanation", layer: "skills", category: "skill", files: ["skills/oma-explanation/"] },
  { id: "oma-recap", label: "oma-recap", description: "Session recaps", layer: "skills", category: "skill", files: ["skills/oma-recap/"] },
  { id: "oma-skill-creation", label: "oma-skill-creation", description: "Skill authoring", layer: "skills", category: "skill", files: ["skills/oma-skill-creation/"] },
  { id: "oma-translation", label: "oma-translation", description: "Localization", layer: "skills", category: "skill", files: ["skills/oma-translation/"] },
  { id: "oma-academic-writing", label: "oma-academic-writing", description: "Academic writing", layer: "skills", category: "skill", files: ["skills/oma-academic-writing/"] },
  { id: "oma-hwp", label: "oma-hwp", description: "HWP document processing", layer: "skills", category: "skill", files: ["skills/oma-hwp/"] },
  { id: "oma-pdf", label: "oma-pdf", description: "PDF processing", layer: "skills", category: "skill", files: ["skills/oma-pdf/"] },
  { id: "oma-image", label: "oma-image", description: "Image generation", layer: "skills", category: "skill", files: ["skills/oma-image/"] },
  { id: "oma-slide", label: "oma-slide", description: "Slide deck creation", layer: "skills", category: "skill", files: ["skills/oma-slide/"] },
  { id: "oma-video", label: "oma-video", description: "Video generation", layer: "skills", category: "skill", files: ["skills/oma-video/"] },
  { id: "oma-voice", label: "oma-voice", description: "Voice synthesis", layer: "skills", category: "skill", files: ["skills/oma-voice/"] },
  { id: "oma-unslop", label: "oma-unslop", description: "Copy review", layer: "skills", category: "skill", files: ["skills/oma-unslop/"] },

  // African Domain Skills
  { id: "oma-africa-mobile-money", label: "oma-africa-mobile-money", description: "18 providers: M-Pesa, MTN MoMo, Airtel, Orange, Wave, EcoCash, Paga, Opay, Flutterwave, Chipper, WorldRemit, Paystack", layer: "african-skills", category: "african-skill", files: ["skills/oma-africa-mobile-money/"] },
  { id: "oma-africa-fintech", label: "oma-africa-fintech", description: "Flutterwave, Paystack, Chipper, virtual accounts, cross-border FX, KYC/AML (BVN, NIN, KRA PIN, Ghana Card)", layer: "african-skills", category: "african-skill", files: ["skills/oma-africa-fintech/"] },
  { id: "oma-africa-healthcare", label: "oma-africa-healthcare", description: "mPharma, Helium Health, LifeBank, OpenMRS, DHIS2, NHIS, SHA, RSSB, FHIR", layer: "african-skills", category: "african-skill", files: ["skills/oma-africa-healthcare/"] },
  { id: "oma-africa-agriculture", label: "oma-africa-agriculture", description: "Apollo, ThriveAgric, Hello Tractor, ACRE, Pula, precision farming, crop insurance, market linkage", layer: "african-skills", category: "african-skill", files: ["skills/oma-africa-agriculture/"] },
  { id: "oma-africa-logistics", label: "oma-africa-logistics", description: "Sendy, Kobo360, Lori, GIG, DHL, freight, last-mile, warehouse, cross-border (EAC, SADC, ECOWAS)", layer: "african-skills", category: "african-skill", files: ["skills/oma-africa-logistics/"] },
  { id: "oma-africa-government", label: "oma-africa-government", description: "eCitizen, KRA, NTSA, Huduma, URA, NIRA, GRA, FIRS, NIMC, digital ID, tax, procurement", layer: "african-skills", category: "african-skill", files: ["skills/oma-africa-government/"] },
  { id: "oma-africa-education", label: "oma-africa-education", description: "Eneza, M-Shule, uLesson, ALX, Moringa, LMS, adaptive learning, SMS/USSD/IVR, EMIS", layer: "african-skills", category: "african-skill", files: ["skills/oma-africa-education/"] },

  // Resources Layer
  { id: "execution-protocol", label: "execution-protocol.md", description: "Canonical workflow steps", layer: "resources", category: "resource", files: ["skills/_shared/resources/execution-protocol.md"] },
  { id: "methodology-selection", label: "methodology-selection.md", description: "Diagnostic/Recommendation/Design-Twice/ATAM/CBAM/ADR modes", layer: "resources", category: "resource", files: ["skills/_shared/resources/methodology-selection.md"] },
  { id: "stakeholder-synthesis", label: "stakeholder-synthesis.md", description: "Cross-cutting consultation protocol", layer: "resources", category: "resource", files: ["skills/_shared/resources/stakeholder-synthesis.md"] },
  { id: "output-templates", label: "output-templates.md", description: "Artifact shapes (ADR, recommendation, comparison)", layer: "resources", category: "resource", files: ["skills/_shared/resources/output-templates.md"] },
  { id: "checklist", label: "checklist.md", description: "Pre-handoff quality checks", layer: "resources", category: "resource", files: ["skills/_shared/resources/checklist.md"] },
  { id: "api-evolution", label: "api-evolution.md", description: "Versioning, deprecation, lifecycle patterns", layer: "resources", category: "resource", files: ["skills/_shared/resources/api-evolution.md"] },
  { id: "migration-patterns", label: "migration-patterns.md", description: "Strangler fig, branch by abstraction, expand-contract", layer: "resources", category: "resource", files: ["skills/_shared/resources/migration-patterns.md"] },
  { id: "code-intelligence", label: "code-intelligence.md", description: "Code search, navigation, symbols, references", layer: "resources", category: "resource", files: ["skills/_shared/references/_shared/core/code-intelligence.md"] },
  { id: "context-loading", label: "context-loading.md", description: "Project context loading strategies", layer: "resources", category: "resource", files: ["skills/_shared/references/_shared/core/context-loading.md"] },
  { id: "difficulty-guide", label: "difficulty-guide.md", description: "Task decomposition by complexity", layer: "resources", category: "resource", files: ["skills/_shared/references/_shared/core/difficulty-guide.md"] },
  { id: "clarification-protocol", label: "clarification-protocol.md", description: "When and how to clarify", layer: "resources", category: "resource", files: ["skills/_shared/references/_shared/core/clarification-protocol.md"] },
  { id: "quality-principles", label: "quality-principles.md", description: "Engineering quality standards", layer: "resources", category: "resource", files: ["skills/_shared/references/_shared/core/quality-principles.md"] },
  { id: "diagram-engine", label: "diagram-engine.md", description: "Archify, Mermaid, stack-diagram routes", layer: "resources", category: "resource", files: ["skills/_shared/conditional/diagram-engine.md"] },

  // Runtime Layer
  { id: "cli", label: "CLI (oma)", description: "30+ subcommands: install, bridge, mcp-server, skills, workflows", layer: "runtime", category: "runtime", files: ["cli/"] },
  { id: "hooks", label: "Hooks (oma-hook.sh)", description: "Vendor integration hooks for Claude, Codex, Cursor", layer: "runtime", category: "runtime", files: ["hooks/"] },
  { id: "bridge", label: "Bridge (Serena proxy)", description: "Shared Serena stdio proxy per project/context", layer: "runtime", category: "runtime", files: ["cli/commands/bridge/"] },
  { id: "mcp-server", label: "MCP Server (NEW)", description: "Exposes 39 skills via stdio, HTTP, SSE transports", layer: "runtime", category: "runtime", files: ["cli/src/mcp-server/"] },
  { id: "agent-spawn", label: "Agent Spawn", description: "Cross-vendor subagent dispatch (oma agent spawn)", layer: "runtime", category: "runtime", files: ["cli/io/runtime-dispatch/"] },
  { id: "skill-injector", label: "Skill Injector", description: "Dynamic skill loading from .agents/skills/", layer: "runtime", category: "runtime", files: ["cli/utils/skill-injector.ts"] },

  // Integrations Layer
  { id: "vendors", label: "12+ Vendors", description: "Claude Code, Codex, Cursor, OpenCode, Antigravity, Grok, Kimi, Qwen, Kilo, Pi, Hermes, ZCode", layer: "integrations", category: "integration" },
  { id: "mcp-serena", label: "MCP: Serena", description: "Code intelligence language server", layer: "integrations", category: "integration" },
  { id: "mcp-aside", label: "MCP: Aside", description: "Browser automation", layer: "integrations", category: "integration" },
  { id: "mcp-oma", label: "MCP: OMA Server", description: "New - exposes oh-my-agent skills to other agents", layer: "integrations", category: "integration" },
  { id: "plugins-copilot", label: "Plugin: Copilot", description: "GitHub Copilot CLI Agent Plugins 1.0", layer: "integrations", category: "integration" },
  { id: "plugins-qwen", label: "Plugin: Qwen Code", description: "Qwen Code .claude-plugin marketplace", layer: "integrations", category: "integration" },
  { id: "plugins-kiro", label: "Plugin: Kiro", description: "Kiro CLI platform installer", layer: "integrations", category: "integration" },
  { id: "ci-cd", label: "CI/CD", description: "GitHub Actions: test, build, plugin discovery, agent plugin hosts", layer: "integrations", category: "integration", files: [".github/workflows/"] },

  // Memory/State Layer
  { id: "serena", label: "Serena Daemon", description: "Shared language server per project/context (ide, oma, repl)", layer: "memory", category: "memory" },
  { id: "agent-memory", label: "AgentMemory", description: "Semantic memory service (launchd/systemd/Task Scheduler)", layer: "memory", category: "memory" },
  { id: "local-state", label: "Local State", description: ".agents/state/ for run results, artifacts, logs", layer: "memory", category: "memory", files: [".agents/state/"] },
  { id: "project-context", label: "Project Context", description: ".serena/, .agents/oma-context/ for project registration", layer: "memory", category: "memory" },
];

// Create edges
const createEdges = (): ArchitectureEdge[] => {
  const edges: ArchitectureEdge[] = [];

  // Workflows → Roles
  const workflowRoles: Record<string, string[]> = {
    brainstorm: ["pm-planner", "architecture-reviewer"],
    plan: ["pm-planner", "architecture-reviewer"],
    architecture: ["architecture-reviewer"],
    design: ["design-reviewer", "frontend-engineer"],
    work: ["pm-planner", "architecture-reviewer", "backend-engineer", "frontend-engineer", "mobile-engineer", "db-engineer", "tf-infra-engineer", "qa-reviewer"],
    ultrawork: ["pm-planner", "architecture-reviewer", "backend-engineer", "frontend-engineer", "mobile-engineer", "db-engineer", "tf-infra-engineer", "qa-reviewer", "refactor-engineer", "docs-curator"],
    review: ["qa-reviewer"],
    debug: ["debug-investigator"],
    scm: ["pm-planner"],
    docs: ["docs-curator"],
  };

  Object.entries(workflowRoles).forEach(([workflow, roles]) => {
    roles.forEach(role => {
      edges.push({
        id: `e-${workflow}-${role}`,
        source: workflow,
        target: role,
        type: "smoothstep",
        animated: true,
        style: { stroke: "#7C3AED", strokeWidth: 1.5 },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#7C3AED" },
      });
    });
  });

  // Roles → Skills
  const roleSkills: Record<string, string[]> = {
    "pm-planner": ["oma-pm", "oma-brainstorm", "oma-scm"],
    "architecture-reviewer": ["oma-architecture", "oma-brainstorm"],
    "backend-engineer": ["oma-backend", "oma-db", "oma-tf-infra", "oma-security"],
    "frontend-engineer": ["oma-frontend", "oma-design", "oma-qa"],
    "mobile-engineer": ["oma-mobile", "oma-frontend", "oma-design"],
    "db-engineer": ["oma-db", "oma-backend"],
    "tf-infra-engineer": ["oma-tf-infra", "oma-backend"],
    "design-reviewer": ["oma-design", "oma-frontend"],
    "qa-reviewer": ["oma-qa", "oma-security", "oma-observability"],
    "debug-investigator": ["oma-debug", "oma-backend", "oma-frontend"],
    "refactor-engineer": ["oma-refactor", "oma-backend", "oma-frontend"],
    "docs-curator": ["oma-docs", "oma-explanation", "oma-recap"],
    "research-explorer": ["oma-search", "oma-market", "oma-scholar", "oma-academic-writing"],
  };

  Object.entries(roleSkills).forEach(([role, skills]) => {
    skills.forEach(skill => {
      edges.push({
        id: `e-${role}-${skill}`,
        source: role,
        target: skill,
        type: "smoothstep",
        style: { stroke: "#EC4899", strokeWidth: 1 },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#EC4899" },
      });
    });
  });

  // Skills → African Skills (cross-references)
  const skillAfricanRefs: Record<string, string[]> = {
    "oma-backend": ["oma-africa-fintech", "oma-africa-mobile-money", "oma-africa-government"],
    "oma-frontend": ["oma-africa-education", "oma-africa-healthcare"],
    "oma-mobile": ["oma-africa-mobile-money", "oma-africa-fintech", "oma-africa-healthcare", "oma-africa-agriculture"],
    "oma-db": ["oma-africa-healthcare", "oma-africa-government", "oma-africa-education"],
    "oma-security": ["oma-africa-fintech", "oma-africa-government", "oma-africa-mobile-money"],
    "oma-tf-infra": ["oma-africa-logistics", "oma-africa-agriculture", "oma-africa-government"],
  };

  Object.entries(skillAfricanRefs).forEach(([skill, africanSkills]) => {
    africanSkills.forEach(afSkill => {
      edges.push({
        id: `e-${skill}-${afSkill}`,
        source: skill,
        target: afSkill,
        type: "smoothstep",
        style: { stroke: "#10B981", strokeWidth: 1, strokeDasharray: "5,5" },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#10B981" },
      });
    });
  });

  // Skills → Resources
  const skillResources: Record<string, string[]> = {
    "oma-architecture": ["execution-protocol", "methodology-selection", "output-templates", "api-evolution", "migration-patterns", "diagram-engine"],
    "oma-pm": ["execution-protocol", "difficulty-guide", "checklist"],
    "oma-backend": ["code-intelligence", "execution-protocol", "quality-principles"],
    "oma-frontend": ["code-intelligence", "quality-principles"],
    "oma-debug": ["code-intelligence", "execution-protocol", "clarification-protocol"],
    "oma-qa": ["code-intelligence", "quality-principles", "checklist"],
    "oma-docs": ["output-templates", "clarification-protocol"],
    "oma-search": ["context-loading"],
    "oma-refactor": ["code-intelligence", "quality-principles"],
  };

  Object.entries(skillResources).forEach(([skill, resources]) => {
    resources.forEach(resource => {
      edges.push({
        id: `e-${skill}-${resource}`,
        source: skill,
        target: resource,
        type: "smoothstep",
        style: { stroke: "#F59E0B", strokeWidth: 0.8, strokeDasharray: "3,3" },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#F59E0B" },
      });
    });
  });

  // Runtime → Integrations
  const runtimeIntegrations = [
    ["cli", "vendors"],
    ["cli", "mcp-serena"],
    ["cli", "mcp-aside"],
    ["cli", "mcp-oma"],
    ["bridge", "mcp-serena"],
    ["hooks", "vendors"],
    ["mcp-server", "mcp-oma"],
    ["agent-spawn", "vendors"],
    ["cli", "plugins-copilot"],
    ["cli", "plugins-qwen"],
    ["cli", "plugins-kiro"],
    ["ci-cd", "vendors"],
  ];

  runtimeIntegrations.forEach(([source, target]) => {
    edges.push({
      id: `e-${source}-${target}`,
      source,
      target,
      type: "smoothstep",
      style: { stroke: "#6366F1", strokeWidth: 1.5 },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#6366F1" },
    });
  });

  // Integrations → Memory
  const integrationMemory = [
    ["mcp-serena", "serena"],
    ["mcp-oma", "local-state"],
    ["vendors", "local-state"],
    ["agent-spawn", "local-state"],
    ["ci-cd", "local-state"],
  ];

  integrationMemory.forEach(([source, target]) => {
    edges.push({
      id: `e-${source}-${target}`,
      source,
      target,
      type: "smoothstep",
      style: { stroke: "#84CC16", strokeWidth: 1 },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#84CC16" },
    });
  });

  // Memory internal
  edges.push({
    id: "e-serena-agent-memory",
    source: "serena",
    target: "agent-memory",
    type: "smoothstep",
    style: { stroke: "#84CC16", strokeWidth: 1 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#84CC16" },
  });

  edges.push({
    id: "e-local-state-project-context",
    source: "local-state",
    target: "project-context",
    type: "smoothstep",
    style: { stroke: "#84CC16", strokeWidth: 1 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#84CC16" },
  });

  return edges;
};

// Custom node component
const ArchitectureNode = ({ data }: { data: ArchitectureNodeData }) => {
  const layer = LAYERS.find(l => l.id === data.layer);
  const color = layer?.color || "#6B7280";

  return (
    <div
      className="architecture-node"
      style={{
        borderColor: color,
        background: `linear-gradient(135deg, ${color}15, ${color}05)`,
      }}
    >
      <Handle type="target" position={Position.Top} className="node-handle" />
      <div className="node-header" style={{ borderBottomColor: color }}>
        <span className="node-label">{data.label}</span>
        <span className="node-layer-badge" style={{ backgroundColor: color }}>
          {layer?.label.split(" ")[0]}
        </span>
      </div>
      <div className="node-description">{data.description}</div>
      {data.files && data.files.length > 0 && (
        <div className="node-files">
          {data.files.map(f => <span key={f} className="file-tag">{f}</span>)}
        </div>
      )}
      {data.skills && data.skills.length > 0 && (
        <div className="node-skills">
          {data.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} className="node-handle" />
    </div>
  );
};

const nodeTypes: NodeTypes = {
  architecture: ArchitectureNode,
};

const edgeTypes: EdgeTypes = {
  smoothstep: undefined, // use default
};

export const ArchitectureVisualization: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState<ArchitectureNode>(
    NODE_DATA.map((d, i) => ({
      id: d.id,
      type: "architecture",
      position: { x: 0, y: 0 }, // will be laid out by layer
      data: d,
    }))
  );

  const [edges, setEdges, onEdgesChange] = useEdgesState<ArchitectureEdge>(createEdges());
  const [selectedLayer, setSelectedLayer] = useState<LayerId | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewport, setViewport] = useState({ x: 0, y: 0, zoom: 0.5 });

  // Layout nodes by layer
  const laidOutNodes = useMemo(() => {
    const layerGroups: Record<LayerId, ArchitectureNode[]> = {
      workflows: [],
      roles: [],
      skills: [],
      "african-skills": [],
      resources: [],
      runtime: [],
      integrations: [],
      memory: [],
    };

    nodes.forEach(node => {
      const layer = node.data.layer as LayerId;
      if (layerGroups[layer]) {
        layerGroups[layer].push(node);
      }
    });

    const result: ArchitectureNode[] = [];
    const layerSpacing = 280;
    const nodeSpacing = 140;
    const startX = 100;

    LAYERS.forEach((layerConfig, layerIndex) => {
      const layerNodes = layerGroups[layerConfig.id];
      const count = layerNodes.length;
      const totalWidth = (count - 1) * nodeSpacing;
      const startXLayer = startX - totalWidth / 2;
      const y = 100 + layerIndex * layerSpacing;

      layerNodes.forEach((node, nodeIndex) => {
        result.push({
          ...node,
          position: {
            x: startXLayer + nodeIndex * nodeSpacing,
            y,
          },
          selected: false,
        });
      });
    });

    return result;
  }, [nodes]);

  // Filter nodes and edges based on selection and search
  const filteredNodes = useMemo(() => {
    return laidOutNodes.filter(node => {
      const layerMatch = selectedLayer === "all" || node.data.layer === selectedLayer;
      const searchMatch = searchQuery === "" ||
        node.data.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        node.data.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        node.data.category.toLowerCase().includes(searchQuery.toLowerCase());
      return layerMatch && searchMatch;
    });
  }, [laidOutNodes, selectedLayer, searchQuery]);

  const filteredNodeIds = new Set(filteredNodes.map(n => n.id));
  const filteredEdges = useMemo(() => {
    return edges.filter(edge =>
      filteredNodeIds.has(edge.source) && filteredNodeIds.has(edge.target)
    );
  }, [edges, filteredNodeIds]);

  const onConnect = useCallback((params: Connection) => {
    setEdges(eds => addEdge({ ...params, type: "smoothstep", animated: true }, eds));
  }, [setEdges]);

  const handleNodeClick = useCallback((_event: React.MouseEvent, node: ArchitectureNode) => {
    console.log("Node clicked:", node.data);
  }, []);

  return (
    <div className="architecture-visualization">
      <div className="visualization-header">
        <h1>oh-my-agent Architecture</h1>
        <p className="subtitle">Interactive 6+1 Layer Harness Architecture with 39 Skills (32 Core + 7 African Domain)</p>
        
        <div className="controls">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search nodes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="layer-filters">
            <button
              className={selectedLayer === "all" ? "active" : ""}
              onClick={() => setSelectedLayer("all")}
            >
              All Layers
            </button>
            {LAYERS.map(layer => (
              <button
                key={layer.id}
                className={selectedLayer === layer.id ? "active" : ""}
                onClick={() => setSelectedLayer(layer.id)}
                style={{ borderColor: layer.color }}
              >
                {layer.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="visualization-canvas">
        <ReactFlow
          nodes={filteredNodes}
          edges={filteredEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onViewportChange={setViewport}
          viewport={viewport}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitView={false}
          connectionMode={false}
        >
          <Background
            color="#E5E7EB"
            gap={20}
            size={1}
            style={{ opacity: 0.3 }}
          />
          <Controls />
          <MiniMap
            nodeColor={node => {
              const layer = LAYERS.find(l => l.id === node.data.layer);
              return layer?.color || "#6B7280";
            }}
            maskColor="rgba(0,0,0,0.1)"
          />
          <Panel position="bottom-right">
            <div className="legend">
              <h4>Layers</h4>
              {LAYERS.map(layer => (
                <div key={layer.id} className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: layer.color }} />
                  <span>{layer.label}</span>
                </div>
              ))}
              <div className="legend-divider" />
              <h4>Edge Types</h4>
              <div className="legend-item">
                <span className="legend-line" style={{ background: "linear-gradient(90deg, #7C3AED, #7C3AED)" }} />
                <span>Workflow → Role</span>
              </div>
              <div className="legend-item">
                <span className="legend-line" style={{ background: "linear-gradient(90deg, #EC4899, #EC4899)" }} />
                <span>Role → Skill</span>
              </div>
              <div className="legend-item">
                <span className="legend-line dashed" style={{ background: "linear-gradient(90deg, #10B981, #10B981)" }} />
                <span>Skill → African Skill</span>
              </div>
              <div className="legend-item">
                <span className="legend-line dotted" style={{ background: "linear-gradient(90deg, #F59E0B, #F59E0B)" }} />
                <span>Skill → Resource</span>
              </div>
              <div className="legend-item">
                <span className="legend-line" style={{ background: "linear-gradient(90deg, #6366F1, #6366F1)" }} />
                <span>Runtime → Integration</span>
              </div>
              <div className="legend-item">
                <span className="legend-line" style={{ background: "linear-gradient(90deg, #84CC16, #84CC16)" }} />
                <span>Integration → Memory</span>
              </div>
            </div>
          </Panel>
        </ReactFlow>
      </div>

      <div className="visualization-footer">
        <div className="stats">
          <span>Nodes: {filteredNodes.length} / {laidOutNodes.length}</span>
          <span>Edges: {filteredEdges.length}</span>
          <span>Layers: {LAYERS.length}</span>
          <span>Skills: 39 (32 Core + 7 African)</span>
        </div>
        <div className="attribution">
          Enhanced by GICT Africa Technologies | George Nakisisa | <a href="https://gictafrica.com" target="_blank" rel="noopener">gictafrica.com</a>
        </div>
      </div>
    </div>
  );
};

export default ArchitectureVisualization;
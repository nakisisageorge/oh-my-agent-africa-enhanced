import { type Command, Option } from "commander";
import { runAction } from "../../utils/cli-framework.js";
import { omaHome, profileStateHome } from "../../utils/oma-home.js";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export function registerMcpServer(program: Command): void {
  program
    .command("mcp-server")
    .description("Start MCP server exposing oh-my-agent skills to other agents")
    .option(
      "--stdio",
      "Start stdio transport (for direct agent integration)",
    )
    .option(
      "--http [port]",
      "Start HTTP/Streamable transport (default port: 3000)",
    )
    .option(
      "--sse [port]",
      "Start SSE transport (default port: 3001)",
    )
    .addOption(
      new Option("--skills-path <path>", "Path to .agents/skills directory").hideHelp(),
    )
    .addOption(
      new Option("--project-root <path>", "Project root directory").hideHelp(),
    )
    .addOption(
      new Option("--runtime <name>", "Agent runtime identifier").hideHelp(),
    )
    .option(
      "--all-transports",
      "Start all transports (stdio, HTTP, SSE)",
    )
    .action(
      runAction(
        async (options: {
          stdio?: boolean;
          http?: string | boolean;
          sse?: string | boolean;
          allTransports?: boolean;
          skillsPath?: string;
          projectRoot?: string;
          runtime?: string;
        }) => {
          // Build argv for the MCP server entry point
          const argv: string[] = [];
          
          if (options.allTransports) {
            argv.push("--stdio", "--http", "3000", "--sse", "3001");
          } else {
            if (options.stdio) argv.push("--stdio");
            if (options.http !== undefined) {
              argv.push("--http");
              if (typeof options.http === "string") argv.push(options.http);
            }
            if (options.sse !== undefined) {
              argv.push("--sse");
              if (typeof options.sse === "string") argv.push(options.sse);
            }
          }

          if (options.skillsPath) argv.push("--skills-path", options.skillsPath);
          if (options.projectRoot) argv.push("--project-root", options.projectRoot);
          if (options.runtime) argv.push("--runtime", options.runtime);

          // If no transport specified, default to stdio
          if (!options.stdio && !options.http && !options.sse && !options.allTransports) {
            argv.push("--stdio");
          }

          // Spawn the MCP server as a child process
          const __filename = fileURLToPath(import.meta.url);
          const __dirname = resolve(__filename, "..");
          const serverPath = resolve(__dirname, "mcp-server", "index.ts");

          const child = spawn("bun", ["run", serverPath, ...argv], {
            stdio: "inherit",
            env: {
              ...process.env,
              OMA_HOME: omaHome({ OMA_HOME: process.env.OMA_HOME }),
              OMA_STATE_HOME: profileStateHome({ OMA_STATE_HOME: process.env.OMA_STATE_HOME }),
            },
          });

          return new Promise<void>((resolvePromise, reject) => {
            child.on("exit", (code: number) => {
              if (code === 0) resolvePromise();
              else reject(new Error(`MCP server exited with code ${code}`));
            });
            child.on("error", reject);
          });
        },
      ),
    );
}
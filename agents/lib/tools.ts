import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { execSync } from "node:child_process";
import { dirname, resolve, join, relative } from "node:path";
import type Anthropic from "@anthropic-ai/sdk";
import { ROOT } from "./project-context.js";

export const toolDefinitions: Anthropic.Tool[] = [
  {
    name: "read_file",
    description:
      "Read the contents of a file in the project. Use this to understand existing code before making changes.",
    input_schema: {
      type: "object" as const,
      properties: {
        path: {
          type: "string",
          description: "Absolute or project-relative path to the file",
        },
      },
      required: ["path"],
    },
  },
  {
    name: "write_file",
    description:
      "Write content to a file, creating it if it does not exist. Creates parent directories automatically.",
    input_schema: {
      type: "object" as const,
      properties: {
        path: {
          type: "string",
          description: "Absolute or project-relative path to write",
        },
        content: {
          type: "string",
          description: "Full file content to write",
        },
      },
      required: ["path", "content"],
    },
  },
  {
    name: "run_command",
    description:
      "Run a shell command in the project root. Use for npm run typecheck, npm test, npx playwright test, etc.",
    input_schema: {
      type: "object" as const,
      properties: {
        command: {
          type: "string",
          description: "Shell command to execute",
        },
      },
      required: ["command"],
    },
  },
  {
    name: "list_directory",
    description: "List files and directories at a given path. Useful for exploring project structure.",
    input_schema: {
      type: "object" as const,
      properties: {
        path: {
          type: "string",
          description: "Directory path to list",
        },
      },
      required: ["path"],
    },
  },
];

type ToolInput = Record<string, unknown>;

export async function executeTool(name: string, input: ToolInput): Promise<string> {
  switch (name) {
    case "read_file":
      return handleReadFile(input);
    case "write_file":
      return handleWriteFile(input);
    case "run_command":
      return handleRunCommand(input);
    case "list_directory":
      return handleListDirectory(input);
    default:
      return `Unknown tool: ${name}`;
  }
}

function resolvePath(p: string): string {
  // If relative, resolve from project root
  if (!p.startsWith("/")) return join(ROOT, p);
  return p;
}

function handleReadFile(input: ToolInput): string {
  const filePath = resolvePath(input.path as string);

  // Security guard: reject paths outside ROOT
  if (!filePath.startsWith(ROOT)) {
    return "Error: path is outside the project root";
  }

  try {
    return readFileSync(filePath, "utf-8");
  } catch (err) {
    return `Error reading file: ${err instanceof Error ? err.message : String(err)}`;
  }
}

function handleWriteFile(input: ToolInput): string {
  const filePath = resolvePath(input.path as string);

  // Security guard: reject paths outside ROOT
  if (!filePath.startsWith(ROOT)) {
    return "Error: path is outside the project root";
  }

  try {
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, input.content as string, "utf-8");
    return `Successfully wrote ${relative(ROOT, filePath)}`;
  } catch (err) {
    return `Error writing file: ${err instanceof Error ? err.message : String(err)}`;
  }
}

function handleRunCommand(input: ToolInput): string {
  try {
    const output = execSync(input.command as string, {
      cwd: ROOT,
      encoding: "utf-8",
      timeout: 120_000, // 2 minute timeout
      stdio: ["pipe", "pipe", "pipe"],
    });
    return output || "(command completed with no output)";
  } catch (err: unknown) {
    // execSync throws on non-zero exit; capture stdout+stderr from the error
    if (err && typeof err === "object" && "stdout" in err) {
      const cmdErr = err as { stdout?: string; stderr?: string; message?: string };
      const out = [cmdErr.stdout, cmdErr.stderr].filter(Boolean).join("\n");
      return `Command failed:\n${out || cmdErr.message || "unknown error"}`;
    }
    return `Command error: ${err instanceof Error ? err.message : String(err)}`;
  }
}

function handleListDirectory(input: ToolInput): string {
  const dirPath = resolvePath(input.path as string);

  // Security guard: reject paths outside ROOT
  if (!dirPath.startsWith(ROOT)) {
    return "Error: path is outside the project root";
  }

  try {
    const entries = readdirSync(dirPath);
    const lines = entries.map((entry) => {
      const fullPath = join(dirPath, entry);
      const stat = statSync(fullPath);
      return stat.isDirectory() ? `${entry}/` : entry;
    });
    return lines.join("\n") || "(empty directory)";
  } catch (err) {
    return `Error listing directory: ${err instanceof Error ? err.message : String(err)}`;
  }
}

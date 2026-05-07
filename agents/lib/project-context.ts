import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import Anthropic from "@anthropic-ai/sdk";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");

const DOC_PATHS = {
  architecture: join(ROOT, "docs/architecture.md"),
  codeStyle: join(ROOT, "docs/code-style.md"),
  businessLogic: join(ROOT, "docs/business-logic.md"),
  claudeMd: join(ROOT, ".claude/CLAUDE.md"),
} as const;

export function loadProjectContextBlocks(): Anthropic.TextBlockParam[] {
  const blocks: Anthropic.TextBlockParam[] = [
    {
      type: "text",
      text: `# Project Architecture\n\n${readFileSync(DOC_PATHS.architecture, "utf-8")}`,
    },
    {
      type: "text",
      text: `# Code Style\n\n${readFileSync(DOC_PATHS.codeStyle, "utf-8")}`,
    },
    {
      type: "text",
      text: `# Business Logic\n\n${readFileSync(DOC_PATHS.businessLogic, "utf-8")}`,
    },
    {
      type: "text",
      text: `# CLAUDE.md\n\n${readFileSync(DOC_PATHS.claudeMd, "utf-8")}`,
      cache_control: { type: "ephemeral" },
    },
  ];
  return blocks;
}

export function createClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY environment variable is not set");
  }
  return new Anthropic({ apiKey });
}

export { ROOT };

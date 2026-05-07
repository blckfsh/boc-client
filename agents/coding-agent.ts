import Anthropic from "@anthropic-ai/sdk";
import type { TextBlockParam } from "@anthropic-ai/sdk/resources";
import type { MessageParam, ToolUseBlock } from "@anthropic-ai/sdk/resources/messages";
import { createClient, loadProjectContextBlocks } from "./lib/project-context.js";
import { toolDefinitions, executeTool } from "./lib/tools.js";

const MODEL = "claude-sonnet-4-6";
const MAX_TOKENS = 8192;

async function runAgent(task: string): Promise<void> {
  const client = createClient();

  const systemPrompt: TextBlockParam[] = [
    ...loadProjectContextBlocks(),
    {
      type: "text",
      text: `You are an expert React Router v7 and TypeScript engineer working on the Book of Colors client.

Your capabilities:
- Read and write files in the project using the provided tools
- Run npm scripts (typecheck, build, dev)
- Create new routes, components, and data files following project conventions

Rules you must follow:
- Always run \`npm run typecheck\` after making code changes to verify correctness
- Use \`import type\` for type-only imports (verbatimModuleSyntax is enabled)
- Follow the code style in docs/code-style.md exactly — no comments unless the WHY is non-obvious
- Register new routes in app/routes.ts before creating route files
- Never install new packages unless explicitly asked
- When the task is complete, say "TASK COMPLETE" on its own line`,
    },
  ];

  const messages: MessageParam[] = [{ role: "user", content: task }];

  console.log(`\nStarting coding agent\nTask: ${task}\n${"─".repeat(60)}\n`);

  let iterations = 0;
  const MAX_ITERATIONS = 30;

  // Agentic loop
  while (iterations < MAX_ITERATIONS) {
    iterations++;

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: systemPrompt,
      tools: toolDefinitions,
      messages,
    });

    // Print any text output from this turn
    for (const block of response.content) {
      if (block.type === "text" && block.text.trim()) {
        console.log(block.text);
      }
    }

    // Append assistant response to history
    messages.push({ role: "assistant", content: response.content });

    // Check termination conditions
    if (response.stop_reason === "end_turn") {
      console.log("\n✓ Agent finished.");
      break;
    }

    if (response.stop_reason !== "tool_use") {
      console.log(`\nUnexpected stop_reason: ${response.stop_reason}`);
      break;
    }

    // Execute all tool calls from this turn
    const toolUseBlocks = response.content.filter(
      (b): b is ToolUseBlock => b.type === "tool_use",
    );

    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    for (const toolCall of toolUseBlocks) {
      console.log(`\n[Tool: ${toolCall.name}]`);
      const inputPreview = JSON.stringify(toolCall.input).slice(0, 120);
      console.log(`Input: ${inputPreview}${inputPreview.length >= 120 ? "…" : ""}`);

      const result = await executeTool(toolCall.name, toolCall.input as Record<string, unknown>);

      // Truncate very large results to avoid flooding the context
      const truncated =
        result.length > 8000 ? result.slice(0, 8000) + "\n\n[...output truncated at 8000 chars]" : result;

      console.log(`Result: ${truncated.slice(0, 200)}${truncated.length > 200 ? "…" : ""}`);

      toolResults.push({
        type: "tool_result",
        tool_use_id: toolCall.id,
        content: truncated,
      });
    }

    // Feed tool results back to Claude
    messages.push({ role: "user", content: toolResults });
  }

  if (iterations >= MAX_ITERATIONS) {
    console.log(`\n⚠ Reached maximum iterations (${MAX_ITERATIONS})`);
  }
}

// Entry point
const task = process.argv[2] ?? (await readStdin());
if (!task?.trim()) {
  console.error("Usage: npm run agent:code -- \"<task description>\"");
  process.exit(1);
}

await runAgent(task);

async function readStdin(): Promise<string> {
  return new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf-8");
    process.stdin.on("data", (chunk) => {
      data += chunk;
    });
    process.stdin.on("end", () => resolve(data.trim()));
  });
}

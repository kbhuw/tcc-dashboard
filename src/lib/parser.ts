export interface Message {
  role: "system" | "user" | "assistant" | "tool";
  content: string | ContentBlock[];
}

export interface ContentBlock {
  type: "text" | "tool-call" | "tool-result";
  text?: string;
  toolCallId?: string;
  toolName?: string;
  input?: Record<string, unknown>;
  output?: { type: string; value: string };
  value?: string;
}

export interface ToolDefinition {
  type: string;
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export interface Metrics {
  model: string;
  provider: string;
  operationId: string;
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
  totalTokens: number;
  msToFirstChunk: number;
  msToFinish: number;
  finishReason: string;
  responseModel: string;
  responseId: string;
  responseTimestamp: string;
  runId: string;
  maxRetries: number;
  requestModel: string;
  estimatedCost: number;
}

export interface ParsedTrace {
  // The full context the model received
  input: {
    messages: Message[];  // all messages sent to the model
    tools: ToolDefinition[];
    toolChoice: string;
  };
  // What the model generated
  output: {
    text: string;
    toolCalls: ContentBlock[];
  };
  metrics: Metrics;
  raw: Record<string, unknown>;
}

const MODEL_PRICING: Record<string, { input: number; output: number; cachedInput: number }> = {
  "claude-sonnet-4-20250514": { input: 3, output: 15, cachedInput: 0.3 },
  "claude-opus-4-20250514": { input: 15, output: 75, cachedInput: 1.5 },
  "claude-haiku-3-20240307": { input: 0.25, output: 1.25, cachedInput: 0.03 },
  "gpt-4o": { input: 2.5, output: 10, cachedInput: 1.25 },
  "gpt-4o-mini": { input: 0.15, output: 0.6, cachedInput: 0.075 },
};

function estimateCost(model: string, inputTokens: number, outputTokens: number, cachedTokens: number): number {
  const pricing = MODEL_PRICING[model];
  if (!pricing) return 0;
  const nonCachedInput = inputTokens - cachedTokens;
  return (nonCachedInput / 1_000_000) * pricing.input +
    (cachedTokens / 1_000_000) * pricing.cachedInput +
    (outputTokens / 1_000_000) * pricing.output;
}

export function parseTrace(raw: Record<string, unknown>): ParsedTrace {
  // Parse messages
  let messages: Message[] = [];
  const messagesStr = raw["ai.prompt.messages"] as string | undefined;
  if (messagesStr) {
    try {
      messages = JSON.parse(messagesStr);
    } catch {
      // If it fails to parse, leave empty
    }
  }

  // Parse tool definitions
  const tools: ToolDefinition[] = [];
  const toolKeys = Object.keys(raw)
    .filter((k) => k.startsWith("ai.prompt.tools."))
    .sort((a, b) => {
      const numA = parseInt(a.split(".").pop() || "0");
      const numB = parseInt(b.split(".").pop() || "0");
      return numA - numB;
    });

  for (const key of toolKeys) {
    try {
      const tool = JSON.parse(raw[key] as string);
      tools.push(tool);
    } catch {
      // skip malformed
    }
  }

  // Parse metrics
  const inputTokens = (raw["ai.usage.inputTokens"] as number) || (raw["gen_ai.usage.input_tokens"] as number) || 0;
  const outputTokens = (raw["ai.usage.outputTokens"] as number) || (raw["gen_ai.usage.output_tokens"] as number) || 0;
  const cachedInputTokens = (raw["ai.usage.cachedInputTokens"] as number) || 0;
  const model = (raw["ai.model.id"] as string) || (raw["gen_ai.response.model"] as string) || "unknown";

  const metrics: Metrics = {
    model,
    provider: (raw["ai.model.provider"] as string) || (raw["gen_ai.system"] as string) || "unknown",
    operationId: (raw["ai.operationId"] as string) || (raw["operation.name"] as string) || "",
    inputTokens,
    outputTokens,
    cachedInputTokens,
    totalTokens: (raw["ai.usage.totalTokens"] as number) || inputTokens + outputTokens,
    msToFirstChunk: (raw["ai.response.msToFirstChunk"] as number) || 0,
    msToFinish: (raw["ai.response.msToFinish"] as number) || 0,
    finishReason: (raw["ai.response.finishReason"] as string) || (raw["gen_ai.response.finish_reasons.0"] as string) || "unknown",
    responseModel: (raw["ai.response.model"] as string) || (raw["gen_ai.response.model"] as string) || "",
    responseId: (raw["ai.response.id"] as string) || (raw["gen_ai.response.id"] as string) || "",
    responseTimestamp: (raw["ai.response.timestamp"] as string) || "",
    runId: (raw["tcc.runId"] as string) || "",
    maxRetries: (raw["ai.settings.maxRetries"] as number) || 0,
    requestModel: (raw["gen_ai.request.model"] as string) || "",
    estimatedCost: estimateCost(model, inputTokens, outputTokens, cachedInputTokens),
  };

  // Extract the output — ai.response.text is the raw generated text
  const outputText = (raw["ai.response.text"] as string) || "";

  // The last assistant message may contain tool calls as part of the output
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const outputToolCalls = lastAssistant ? getToolCalls(lastAssistant.content) : [];

  // Tool choice
  const toolChoice = (raw["ai.prompt.toolChoice"] as string) || "";

  return {
    input: {
      messages,
      tools,
      toolChoice,
    },
    output: {
      text: outputText,
      toolCalls: outputToolCalls,
    },
    metrics,
    raw,
  };
}

export function flattenContent(content: string | ContentBlock[]): string {
  if (typeof content === "string") return content;
  return content
    .filter((b) => b.type === "text" && b.text)
    .map((b) => b.text!)
    .join("\n");
}

export function getToolCalls(content: string | ContentBlock[]): ContentBlock[] {
  if (typeof content === "string") return [];
  return content.filter((b) => b.type === "tool-call");
}

export function getToolResults(content: string | ContentBlock[]): ContentBlock[] {
  if (typeof content === "string") return [];
  return content.filter((b) => b.type === "tool-result");
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

// Rough token estimate: ~0.75 tokens per word for English text (Claude/GPT tokenizers)
export function estimateTokens(text: string): number {
  return Math.ceil(countWords(text) * 1.33);
}

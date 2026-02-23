"use client";

import { useState } from "react";
import type { Message, ToolDefinition } from "@/lib/parser";
import { countWords, estimateTokens } from "@/lib/parser";
import { MessageCard } from "@/components/ConversationFlow";
import ToolDefinitions from "@/components/ToolDefinitions";

function SectionHeader({
  title,
  count,
  defaultOpen = true,
  children,
}: {
  title: string;
  count?: number | string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-zinc-800/50 last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-zinc-800/20 transition-colors cursor-pointer"
      >
        <span className="text-[10px] text-zinc-600">{open ? "▼" : "▶"}</span>
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          {title}
        </span>
        {count !== undefined && (
          <span className="text-[10px] text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded">
            {count}
          </span>
        )}
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

export default function InputPanel({
  messages,
  tools,
  toolChoice,
}: {
  messages: Message[];
  tools: ToolDefinition[];
  toolChoice: string;
}) {
  // Separate system messages from conversation history
  const systemMessages = messages.filter((m) => m.role === "system");
  const conversationMessages = messages.filter((m) => m.role !== "system");

  // Count words/tokens for system prompt
  const systemText = systemMessages.reduce((acc, m) => {
    const text = typeof m.content === "string"
      ? m.content
      : m.content.filter((b) => b.type === "text").map((b) => b.text || "").join("");
    return acc + text;
  }, "");
  const systemWords = countWords(systemText);
  const systemTokens = estimateTokens(systemText);

  return (
    <div>
      <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-300">Input</h2>
          <span className="text-[10px] text-zinc-600">
            {messages.length} messages, {tools.length} tools
          </span>
        </div>
        <p className="text-[10px] text-zinc-600 mt-1">
          Everything the model received in its context window
        </p>
      </div>

      <div>
        {/* System Prompt */}
        {systemMessages.length > 0 && (
          <SectionHeader
            title="System Prompt"
            count={`${systemWords.toLocaleString()} words · ~${systemTokens.toLocaleString()} tokens`}
            defaultOpen={true}
          >
            <div className="space-y-2">
              {systemMessages.map((msg, i) => (
                <MessageCard key={i} message={msg} defaultOpen={true} />
              ))}
            </div>
          </SectionHeader>
        )}

        {/* Conversation History */}
        {conversationMessages.length > 0 && (
          <SectionHeader
            title="Conversation History"
            count={conversationMessages.length}
            defaultOpen={true}
          >
            <div className="space-y-2">
              {conversationMessages.map((msg, i) => (
                <MessageCard
                  key={i}
                  message={msg}
                  index={i}
                  defaultOpen={true}
                />
              ))}
            </div>
          </SectionHeader>
        )}

        {/* Tool Definitions */}
        {tools.length > 0 && (
          <SectionHeader
            title="Tool Definitions"
            count={tools.length}
            defaultOpen={false}
          >
            <ToolDefinitions tools={tools} inline />
            {toolChoice && (
              <div className="mt-2 text-[10px] text-zinc-600">
                Tool choice: <span className="font-mono text-zinc-500">{toolChoice}</span>
              </div>
            )}
          </SectionHeader>
        )}
      </div>
    </div>
  );
}

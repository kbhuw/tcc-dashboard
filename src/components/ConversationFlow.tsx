"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Message, ContentBlock } from "@/lib/parser";
import { flattenContent, getToolCalls, getToolResults, countWords, estimateTokens } from "@/lib/parser";

function Collapsible({
  title,
  defaultOpen = false,
  children,
  badge,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  badge?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
      >
        <span className="text-[10px]">{open ? "▼" : "▶"}</span>
        <span>{title}</span>
        {badge && (
          <span className="px-1.5 py-0.5 bg-zinc-800 rounded text-[10px] text-zinc-500">
            {badge}
          </span>
        )}
      </button>
      {open && <div className="mt-2">{children}</div>}
    </div>
  );
}

function ToolCallBlock({ block }: { block: ContentBlock }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2 border border-zinc-700 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-zinc-800/50 text-left cursor-pointer hover:bg-zinc-800 transition-colors"
      >
        <span className="text-[10px] text-zinc-500">{open ? "▼" : "▶"}</span>
        <span className="text-xs font-mono text-violet-400">
          {block.toolName}
        </span>
        <span className="text-[10px] text-zinc-600">tool call</span>
      </button>
      {open && (
        <pre className="p-3 text-xs font-mono text-zinc-400 overflow-x-auto bg-zinc-900/50 max-h-96 overflow-y-auto">
          {JSON.stringify(block.input, null, 2)}
        </pre>
      )}
    </div>
  );
}

function ToolResultBlock({ block }: { block: ContentBlock }) {
  const [open, setOpen] = useState(false);
  const outputText = block.output?.value || JSON.stringify(block.output, null, 2);
  return (
    <div className="mt-2 border border-zinc-700 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-zinc-800/50 text-left cursor-pointer hover:bg-zinc-800 transition-colors"
      >
        <span className="text-[10px] text-zinc-500">{open ? "▼" : "▶"}</span>
        <span className="text-xs font-mono text-emerald-400">
          {block.toolName}
        </span>
        <span className="text-[10px] text-zinc-600">tool result</span>
      </button>
      {open && (
        <pre className="p-3 text-xs font-mono text-zinc-400 overflow-x-auto bg-zinc-900/50 max-h-96 overflow-y-auto">
          {outputText}
        </pre>
      )}
    </div>
  );
}

const ROLE_STYLES: Record<
  string,
  { border: string; label: string; labelColor: string; bg: string }
> = {
  system: {
    border: "border-zinc-700",
    label: "SYSTEM",
    labelColor: "text-zinc-500",
    bg: "bg-zinc-900/30",
  },
  user: {
    border: "border-blue-800/50",
    label: "USER",
    labelColor: "text-blue-400",
    bg: "bg-blue-950/20",
  },
  assistant: {
    border: "border-zinc-700",
    label: "ASSISTANT",
    labelColor: "text-zinc-300",
    bg: "bg-zinc-900/20",
  },
  tool: {
    border: "border-emerald-800/50",
    label: "TOOL",
    labelColor: "text-emerald-400",
    bg: "bg-emerald-950/20",
  },
};

export function MessageCard({
  message,
  index,
  defaultOpen = false,
}: {
  message: Message;
  index?: number;
  defaultOpen?: boolean;
}) {
  const style = ROLE_STYLES[message.role] || ROLE_STYLES.system;
  const textContent = flattenContent(message.content);
  const toolCalls = getToolCalls(message.content);
  const toolResults = getToolResults(message.content);

  const isSystem = message.role === "system";
  const isLong = textContent.length > 500;
  const shouldCollapse = (isSystem || isLong) && !defaultOpen;

  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(textContent);

  const displayText = editing ? editValue : textContent;
  const words = countWords(displayText);
  const tokens = estimateTokens(displayText);

  function renderContent(text: string) {
    if (isSystem) {
      return (
        <div className="system-prompt-markdown text-sm text-zinc-200 leading-relaxed">
          <ReactMarkdown>{text}</ReactMarkdown>
        </div>
      );
    }
    return (
      <pre className="text-xs font-mono text-zinc-300 whitespace-pre-wrap break-words leading-relaxed">
        {text}
      </pre>
    );
  }

  return (
    <div className={`border ${style.border} rounded-lg ${style.bg} overflow-hidden`}>
      <div className="px-4 py-2 flex items-center gap-3 border-b border-zinc-800/50">
        <span className={`text-[10px] font-bold tracking-wider ${style.labelColor}`}>
          {style.label}
        </span>
        {index !== undefined && (
          <span className="text-[10px] text-zinc-700">#{index}</span>
        )}
        <div className="flex items-center gap-3 ml-auto">
          {displayText.length > 0 && (
            <span className="text-[10px] text-zinc-700">
              {words.toLocaleString()} words &middot; ~{tokens.toLocaleString()} tokens
            </span>
          )}
          <button
            onClick={() => {
              if (!editing) setEditValue(textContent);
              setEditing(!editing);
            }}
            className="text-[10px] text-zinc-600 hover:text-zinc-300 transition-colors cursor-pointer"
          >
            {editing ? "view" : "edit"}
          </button>
        </div>
      </div>
      <div className="px-4 py-3">
        {editing ? (
          <textarea
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="w-full min-h-[300px] p-3 bg-zinc-900 border border-zinc-700 rounded-lg text-sm font-mono text-zinc-200 focus:outline-none focus:border-blue-500 resize-y"
            spellCheck={false}
          />
        ) : shouldCollapse ? (
          <Collapsible
            title={isSystem ? "System prompt" : "Full content"}
            defaultOpen={false}
            badge={`${words.toLocaleString()} words · ~${tokens.toLocaleString()} tokens`}
          >
            {renderContent(displayText)}
          </Collapsible>
        ) : (
          renderContent(displayText)
        )}
        {toolCalls.map((tc, i) => (
          <ToolCallBlock key={`call-${i}`} block={tc} />
        ))}
        {toolResults.map((tr, i) => (
          <ToolResultBlock key={`result-${i}`} block={tr} />
        ))}
      </div>
    </div>
  );
}

export default function ConversationFlow({ messages }: { messages: Message[] }) {
  if (messages.length === 0) {
    return (
      <div className="text-sm text-zinc-600 py-8 text-center">
        No messages found in trace.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((msg, i) => (
        <MessageCard key={i} message={msg} index={i} />
      ))}
    </div>
  );
}

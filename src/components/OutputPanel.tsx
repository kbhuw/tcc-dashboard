"use client";

import { useState } from "react";
import type { ContentBlock } from "@/lib/parser";

function ToolCallBlock({ block }: { block: ContentBlock }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-violet-800/30 rounded-lg overflow-hidden bg-violet-950/10">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-violet-900/20 text-left cursor-pointer hover:bg-violet-900/30 transition-colors"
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

export default function OutputPanel({
  text,
  toolCalls,
}: {
  text: string;
  toolCalls: ContentBlock[];
}) {
  const hasText = text.length > 0;
  const hasToolCalls = toolCalls.length > 0;

  return (
    <div>
      <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-300">Output</h2>
          <span className="text-[10px] text-zinc-600">
            {hasText ? `${text.length} chars` : ""}
            {hasText && hasToolCalls ? " + " : ""}
            {hasToolCalls ? `${toolCalls.length} tool call${toolCalls.length > 1 ? "s" : ""}` : ""}
          </span>
        </div>
        <p className="text-[10px] text-zinc-600 mt-1">
          What the model generated
        </p>
      </div>

      <div className="p-4 space-y-4">
        {/* Generated text */}
        {hasText && (
          <div>
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
              Response Text
            </h3>
            <div className="border border-zinc-700 rounded-lg bg-zinc-900/30 p-4">
              <pre className="text-sm font-mono text-zinc-200 whitespace-pre-wrap break-words leading-relaxed">
                {text}
              </pre>
            </div>
          </div>
        )}

        {/* Tool calls */}
        {hasToolCalls && (
          <div>
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
              Tool Calls
            </h3>
            <div className="space-y-2">
              {toolCalls.map((tc, i) => (
                <ToolCallBlock key={i} block={tc} />
              ))}
            </div>
          </div>
        )}

        {!hasText && !hasToolCalls && (
          <div className="text-sm text-zinc-600 py-8 text-center">
            No output found in trace.
          </div>
        )}
      </div>
    </div>
  );
}

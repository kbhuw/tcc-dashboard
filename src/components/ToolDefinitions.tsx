"use client";

import { useState } from "react";
import type { ToolDefinition } from "@/lib/parser";

function ToolCard({ tool }: { tool: ToolDefinition }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-zinc-800 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-zinc-800/50 transition-colors cursor-pointer"
      >
        <span className="text-[10px] text-zinc-600">{open ? "▼" : "▶"}</span>
        <span className="text-sm font-mono text-violet-400">{tool.name}</span>
        <span className="text-xs text-zinc-600 truncate flex-1">
          {tool.description?.slice(0, 80)}
          {tool.description && tool.description.length > 80 ? "..." : ""}
        </span>
      </button>
      {open && (
        <div className="px-4 py-3 border-t border-zinc-800 space-y-3">
          <p className="text-xs text-zinc-400 leading-relaxed">{tool.description}</p>
          <div>
            <h4 className="text-[10px] text-zinc-600 uppercase tracking-wider mb-2">
              Input Schema
            </h4>
            <pre className="text-xs font-mono text-zinc-500 bg-zinc-900/50 rounded-lg p-3 overflow-x-auto max-h-80 overflow-y-auto">
              {JSON.stringify(tool.inputSchema, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ToolDefinitions({
  tools,
  inline = false,
}: {
  tools: ToolDefinition[];
  inline?: boolean;
}) {
  const [open, setOpen] = useState(false);

  if (tools.length === 0) return null;

  // Inline mode: just render the tool cards directly, no wrapper
  if (inline) {
    return (
      <div className="space-y-2">
        {tools.map((tool, i) => (
          <ToolCard key={i} tool={tool} />
        ))}
      </div>
    );
  }

  return (
    <div className="border border-zinc-800 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-zinc-800/30 transition-colors cursor-pointer"
      >
        <span className="text-[10px] text-zinc-600">{open ? "▼" : "▶"}</span>
        <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          Tool Definitions
        </h2>
        <span className="text-xs text-zinc-600">{tools.length} tools</span>
      </button>
      {open && (
        <div className="p-4 space-y-2 border-t border-zinc-800">
          {tools.map((tool, i) => (
            <ToolCard key={i} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}

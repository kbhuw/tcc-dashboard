"use client";

import { useState } from "react";

export default function RawJson({ data }: { data: Record<string, unknown> }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-zinc-800 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-zinc-800/30 transition-colors cursor-pointer"
      >
        <span className="text-[10px] text-zinc-600">{open ? "▼" : "▶"}</span>
        <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          Raw JSON
        </h2>
        <span className="text-xs text-zinc-600">
          {Object.keys(data).length} keys
        </span>
      </button>
      {open && (
        <div className="border-t border-zinc-800">
          <pre className="p-4 text-xs font-mono text-zinc-500 overflow-x-auto max-h-[600px] overflow-y-auto leading-relaxed">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

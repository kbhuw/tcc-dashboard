"use client";

import { useState } from "react";

export default function PasteInput({
  onParse,
}: {
  onParse: (data: Record<string, unknown>) => void;
}) {
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(true);

  function handleParse() {
    setError(null);
    try {
      const parsed = JSON.parse(input);
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        setError("Expected a JSON object, not an array or primitive.");
        return;
      }
      onParse(parsed);
      setIsOpen(false);
    } catch (e) {
      setError(`Invalid JSON: ${(e as Error).message}`);
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="mb-4 px-4 py-2 text-sm bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg border border-zinc-700 transition-colors cursor-pointer"
      >
        Paste new trace
      </button>
    );
  }

  return (
    <div className="mb-6">
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste your trace JSON here..."
        className="w-full h-48 p-4 bg-zinc-900 border border-zinc-700 rounded-lg text-sm font-mono text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-blue-500 resize-y"
        spellCheck={false}
      />
      {error && (
        <p className="mt-2 text-sm text-red-400">{error}</p>
      )}
      <div className="mt-3 flex gap-3">
        <button
          onClick={handleParse}
          className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
        >
          Parse Trace
        </button>
        {input && (
          <button
            onClick={() => {
              setInput("");
              setError(null);
            }}
            className="px-5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm rounded-lg border border-zinc-700 transition-colors cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { parseTrace, type ParsedTrace } from "@/lib/parser";
import PasteInput from "@/components/PasteInput";
import InputPanel from "@/components/InputPanel";
import OutputPanel from "@/components/OutputPanel";
import MetricsSidebar from "@/components/MetricsSidebar";
import RawJson from "@/components/RawJson";

export default function Home() {
  const [trace, setTrace] = useState<ParsedTrace | null>(null);

  function handleParse(data: Record<string, unknown>) {
    setTrace(parseTrace(data));
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-3 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold tracking-tight">
              TCC <span className="text-zinc-600 font-normal">Trace Viewer</span>
            </h1>
            {trace && (
              <PasteInput onParse={handleParse} />
            )}
          </div>
          {trace && (
            <div className="flex items-center gap-4 text-xs text-zinc-600">
              <span className="font-mono">{trace.metrics.model}</span>
              <span>{trace.metrics.inputTokens.toLocaleString()} in</span>
              <span>{trace.metrics.outputTokens.toLocaleString()} out</span>
              <span>{trace.metrics.msToFinish.toFixed(0)}ms</span>
              {trace.metrics.estimatedCost > 0 && (
                <span>${trace.metrics.estimatedCost.toFixed(4)}</span>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      {trace ? (
        <div className="flex">
          {/* Input panel — left, takes majority of space */}
          <div className="flex-[3] border-r border-zinc-800 min-w-0">
            <InputPanel
              messages={trace.input.messages}
              tools={trace.input.tools}
              toolChoice={trace.input.toolChoice}
            />
          </div>

          {/* Output panel — right */}
          <div className="flex-[2] border-r border-zinc-800 min-w-0">
            <OutputPanel
              text={trace.output.text}
              toolCalls={trace.output.toolCalls}
            />
          </div>

          {/* Metrics sidebar — far right, narrow */}
          <div className="w-64 shrink-0 p-4">
            <MetricsSidebar metrics={trace.metrics} />
            <div className="mt-6">
              <RawJson data={trace.raw} />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center py-48">
          <div className="text-center max-w-md">
            <PasteInput onParse={handleParse} />
            <p className="text-zinc-700 text-xs mt-4">
              Paste a trace JSON to see what went in and what came out.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

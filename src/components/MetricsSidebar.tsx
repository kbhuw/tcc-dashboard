"use client";

import type { Metrics } from "@/lib/parser";

function MetricRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-zinc-800">
      <span className="text-zinc-500 text-xs">{label}</span>
      <span className="text-zinc-200 text-xs font-mono">{value}</span>
    </div>
  );
}

function TokenBar({
  label,
  value,
  max,
  color,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
}) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-zinc-500">{label}</span>
        <span className="text-zinc-300 font-mono">{value.toLocaleString()}</span>
      </div>
      <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${Math.max(pct, 1)}%` }}
        />
      </div>
    </div>
  );
}

export default function MetricsSidebar({ metrics }: { metrics: Metrics }) {
  const totalTokens = metrics.inputTokens + metrics.outputTokens;
  const maxTokens = Math.max(metrics.inputTokens, metrics.outputTokens, 1);

  const outputSpeed = metrics.msToFinish > 0
    ? (metrics.outputTokens / (metrics.msToFinish / 1000)).toFixed(1)
    : "N/A";

  return (
    <div className="space-y-6">
      {/* Model Info */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
          Model
        </h3>
        <MetricRow label="ID" value={metrics.model} />
        <MetricRow label="Provider" value={metrics.provider} />
        <MetricRow label="Finish" value={metrics.finishReason} />
      </div>

      {/* Token Usage */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
          Tokens
        </h3>
        <TokenBar label="Input" value={metrics.inputTokens} max={maxTokens} color="bg-blue-500" />
        <TokenBar label="Output" value={metrics.outputTokens} max={maxTokens} color="bg-green-500" />
        {metrics.cachedInputTokens > 0 && (
          <TokenBar
            label="Cached"
            value={metrics.cachedInputTokens}
            max={maxTokens}
            color="bg-yellow-500"
          />
        )}
        <div className="flex justify-between text-xs mt-2 pt-2 border-t border-zinc-800">
          <span className="text-zinc-500">Total</span>
          <span className="text-zinc-200 font-mono font-semibold">
            {totalTokens.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Latency */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
          Latency
        </h3>
        <MetricRow
          label="Time to First Chunk"
          value={`${metrics.msToFirstChunk.toFixed(0)}ms`}
        />
        <MetricRow
          label="Total"
          value={`${metrics.msToFinish.toFixed(0)}ms`}
        />
        <MetricRow label="Output Speed" value={`${outputSpeed} tok/s`} />
        {/* TTFC vs generation visual */}
        <div className="mt-3">
          <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-amber-500"
              style={{
                width: `${metrics.msToFinish > 0 ? (metrics.msToFirstChunk / metrics.msToFinish) * 100 : 0}%`,
              }}
              title="Time to first chunk"
            />
            <div
              className="h-full bg-emerald-500"
              style={{
                width: `${metrics.msToFinish > 0 ? ((metrics.msToFinish - metrics.msToFirstChunk) / metrics.msToFinish) * 100 : 0}%`,
              }}
              title="Generation time"
            />
          </div>
          <div className="flex justify-between text-[10px] mt-1 text-zinc-600">
            <span>TTFC</span>
            <span>Generation</span>
          </div>
        </div>
      </div>

      {/* Cost */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
          Cost
        </h3>
        <MetricRow
          label="Estimated"
          value={metrics.estimatedCost > 0 ? `$${metrics.estimatedCost.toFixed(4)}` : "N/A"}
        />
      </div>

      {/* IDs */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
          Identifiers
        </h3>
        {metrics.runId && (
          <MetricRow label="Run ID" value={metrics.runId.slice(0, 12) + "..."} />
        )}
        {metrics.responseId && (
          <MetricRow label="Response ID" value={metrics.responseId.slice(0, 16) + "..."} />
        )}
        {metrics.responseTimestamp && (
          <MetricRow
            label="Timestamp"
            value={new Date(metrics.responseTimestamp).toLocaleString()}
          />
        )}
      </div>
    </div>
  );
}

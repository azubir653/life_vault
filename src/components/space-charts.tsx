"use client";

import { useMemo, useState } from "react";
import type { ColumnDef, RowRec } from "@/lib/client";

const NUM_TYPES = new Set(["number", "currency", "rating"]);

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

// Line chart + summary stats for a Space: plot one number column over a date
// column. Serves fuel rates / mileage / spend trends without a charting lib.
export function SpaceCharts({
  columns,
  rows,
}: {
  columns: ColumnDef[];
  rows: RowRec[];
}) {
  const dateCols = columns.filter((c) => c.type === "date");
  const numCols = columns.filter((c) => NUM_TYPES.has(c.type));

  const [xId, setX] = useState(dateCols[0]?.id ?? "");
  const [yId, setY] = useState(numCols[0]?.id ?? "");

  const points = useMemo(() => {
    return rows
      .map((r) => {
        const t = Date.parse(String(r.data[xId] ?? ""));
        const v = Number(r.data[yId]);
        return Number.isNaN(t) || Number.isNaN(v) || r.data[yId] === "" || r.data[yId] == null
          ? null
          : { t, v };
      })
      .filter((p): p is { t: number; v: number } => p !== null)
      .sort((a, b) => a.t - b.t);
  }, [rows, xId, yId]);

  if (dateCols.length === 0 || numCols.length === 0)
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/50 px-8 py-16 text-center text-sm text-muted-foreground">
        Charts need at least one <b>Date</b> column and one <b>Number/Currency</b> column.
      </div>
    );

  const vals = points.map((p) => p.v);
  const stats = vals.length
    ? {
        count: vals.length,
        sum: vals.reduce((a, b) => a + b, 0),
        avg: vals.reduce((a, b) => a + b, 0) / vals.length,
        min: Math.min(...vals),
        max: Math.max(...vals),
      }
    : null;

  // SVG geometry
  const W = 720,
    H = 260,
    P = 36;
  const tMin = points[0]?.t ?? 0,
    tMax = points[points.length - 1]?.t ?? 1;
  const vMin = stats?.min ?? 0,
    vMax = stats?.max ?? 1;
  const sx = (t: number) =>
    P + (tMax === tMin ? 0.5 : (t - tMin) / (tMax - tMin)) * (W - 2 * P);
  const sy = (v: number) =>
    H - P - (vMax === vMin ? 0.5 : (v - vMin) / (vMax - vMin)) * (H - 2 * P);
  const path = points.map((p, i) => `${i ? "L" : "M"}${sx(p.t)},${sy(p.v)}`).join(" ");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <label className="text-sm">
          <span className="mb-1 block text-xs text-muted-foreground">X (date)</span>
          <select
            value={xId}
            onChange={(e) => setX(e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
          >
            {dateCols.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-xs text-muted-foreground">Y (value)</span>
          <select
            value={yId}
            onChange={(e) => setY(e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
          >
            {numCols.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {stats ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(
              [
                ["Entries", stats.count],
                ["Average", fmt(stats.avg)],
                ["Total", fmt(stats.sum)],
                ["Min", fmt(stats.min)],
                ["Max", fmt(stats.max)],
              ] as const
            ).map(([k, v]) => (
              <div
                key={k}
                className="rounded-xl border border-border bg-card px-4 py-3 shadow-[var(--shadow-soft)]"
              >
                <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {k}
                </div>
                <div className="mt-0.5 font-display text-lg font-semibold">{v}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-soft)]">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img">
              {/* axes */}
              <line x1={P} y1={H - P} x2={W - P} y2={H - P} stroke="var(--border)" />
              <line x1={P} y1={P} x2={P} y2={H - P} stroke="var(--border)" />
              {/* avg guide */}
              <line
                x1={P}
                y1={sy(stats.avg)}
                x2={W - P}
                y2={sy(stats.avg)}
                stroke="var(--muted-foreground)"
                strokeDasharray="4 4"
                opacity="0.4"
              />
              <path d={path} fill="none" stroke="var(--primary)" strokeWidth="2" />
              {points.map((p, i) => (
                <circle key={i} cx={sx(p.t)} cy={sy(p.v)} r="3" fill="var(--primary)" />
              ))}
              {/* end labels */}
              <text x={P} y={H - 8} fontSize="11" fill="var(--muted-foreground)">
                {new Date(tMin).toLocaleDateString()}
              </text>
              <text
                x={W - P}
                y={H - 8}
                fontSize="11"
                textAnchor="end"
                fill="var(--muted-foreground)"
              >
                {new Date(tMax).toLocaleDateString()}
              </text>
            </svg>
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 px-8 py-16 text-center text-sm text-muted-foreground">
          No rows with both a date and a value yet.
        </div>
      )}
    </div>
  );
}

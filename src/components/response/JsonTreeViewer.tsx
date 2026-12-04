"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

interface JsonTreeViewerProps {
  data: unknown;
  searchQuery: string;
}

function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);
  if (parts.length <= 1) return text;
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark
        key={idx}
        className="rounded bg-amber-400/35 px-0.5 text-amber-100"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

interface JsonNodeProps {
  label?: string;
  value: unknown;
  depth: number;
  searchQuery: string;
  defaultOpenDepth: number;
  resetSignal: number;
  isLast: boolean;
}

function JsonNode({
  label,
  value,
  depth,
  searchQuery,
  defaultOpenDepth,
  resetSignal,
  isLast,
}: JsonNodeProps) {
  const [expanded, setExpanded] = useState(depth < defaultOpenDepth);

  React.useEffect(() => {
    setExpanded(depth < defaultOpenDepth);
  }, [defaultOpenDepth, depth, resetSignal]);

  const comma = isLast ? "" : ",";

  if (value === null || typeof value !== "object") {
    let valueElement: React.ReactNode;
    if (typeof value === "string") {
      valueElement = (
        <span className="text-emerald-300">
          &quot;{highlightText(value, searchQuery)}&quot;
        </span>
      );
    } else if (typeof value === "number") {
      valueElement = (
        <span className="text-amber-300">
          {highlightText(String(value), searchQuery)}
        </span>
      );
    } else if (typeof value === "boolean") {
      valueElement = (
        <span className="text-violet-300">
          {highlightText(String(value), searchQuery)}
        </span>
      );
    } else {
      valueElement = <span className="text-slate-400">null</span>;
    }

    return (
      <div className="leading-6 hover:bg-slate-800/35">
        {label !== undefined ? (
          <>
            <span className="text-sky-300">
              &quot;{highlightText(label, searchQuery)}&quot;
            </span>
            <span className="text-slate-400">: </span>
          </>
        ) : null}
        {valueElement}
        <span className="text-slate-500">{comma}</span>
      </div>
    );
  }

  const isArray = Array.isArray(value);
  const entries = isArray
    ? value.map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>);

  const openBracket = isArray ? "[" : "{";
  const closeBracket = isArray ? "]" : "}";

  if (entries.length === 0) {
    return (
      <div className="leading-6 hover:bg-slate-800/35">
        {label !== undefined ? (
          <>
            <span className="text-sky-300">
              &quot;{highlightText(label, searchQuery)}&quot;
            </span>
            <span className="text-slate-400">: </span>
          </>
        ) : null}
        <span className="text-slate-300">
          {openBracket}
          {closeBracket}
        </span>
        <span className="text-slate-500">{comma}</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center leading-6 hover:bg-slate-800/35">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? "Collapse node" : "Expand node"}
          className="mr-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-700/70 hover:text-cyan-300"
        >
          {expanded ? (
            <ChevronDown className="h-3 w-3" />
          ) : (
            <ChevronRight className="h-3 w-3" />
          )}
        </button>

        {label !== undefined ? (
          <>
            <span className="text-sky-300">
              &quot;{highlightText(label, searchQuery)}&quot;
            </span>
            <span className="text-slate-400">: </span>
          </>
        ) : null}

        <span className="text-slate-300">{openBracket}</span>
        {!expanded && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="mx-1.5 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-cyan-300 hover:bg-slate-700"
          >
            {entries.length} {isArray ? "items" : "keys"}
          </button>
        )}
        {!expanded && (
          <span className="text-slate-300">
            {closeBracket}
            <span className="text-slate-500">{comma}</span>
          </span>
        )}
      </div>

      {expanded && (
        <div className="ml-4 border-l border-slate-800/90 pl-3">
          {entries.map(([key, child], idx) => (
            <JsonNode
              key={isArray ? idx : key}
              label={isArray ? undefined : key}
              value={child}
              depth={depth + 1}
              searchQuery={searchQuery}
              defaultOpenDepth={defaultOpenDepth}
              resetSignal={resetSignal}
              isLast={idx === entries.length - 1}
            />
          ))}
        </div>
      )}

      {expanded && (
        <div className="pl-5 leading-6 text-slate-300">
          {closeBracket}
          <span className="text-slate-500">{comma}</span>
        </div>
      )}
    </div>
  );
}

export function JsonTreeViewer({ data, searchQuery }: JsonTreeViewerProps) {
  const [defaultOpenDepth, setDefaultOpenDepth] = useState(4);
  const [resetSignal, setResetSignal] = useState(0);

  const formattedCompactMeta = useMemo(() => {
    if (Array.isArray(data)) return `Array (${data.length})`;
    if (data && typeof data === "object") {
      return `Object (${Object.keys(data as Record<string, unknown>).length} keys)`;
    }
    return "Primitive";
  }, [data]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2 text-[11px] text-slate-400">
        <span className="font-mono">{formattedCompactMeta}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setDefaultOpenDepth(10);
              setResetSignal((n) => n + 1);
            }}
            className="rounded-md border border-slate-700/80 bg-slate-900/80 px-2 py-0.5 text-[11px] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={() => {
              setDefaultOpenDepth(1);
              setResetSignal((n) => n + 1);
            }}
            className="rounded-md border border-slate-700/80 bg-slate-900/80 px-2 py-0.5 text-[11px] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300"
          >
            Collapse All
          </button>
        </div>
      </div>

      <div className="max-h-[460px] overflow-auto font-mono text-xs">
        <JsonNode
          value={data}
          depth={0}
          searchQuery={searchQuery}
          defaultOpenDepth={defaultOpenDepth}
          resetSignal={resetSignal}
          isLast
        />
      </div>
    </div>
  );
}

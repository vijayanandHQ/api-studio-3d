"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import type { KeyValueRow } from "@/types/api";
import { createId } from "@/lib/http-utils";

interface KeyValueEditorProps {
  rows: KeyValueRow[];
  onChange: (rows: KeyValueRow[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  showDescription?: boolean;
  emptyLabel?: string;
  addLabel?: string;
  suggestions?: { label: string; key: string; value: string }[];
}

export function KeyValueEditor({
  rows,
  onChange,
  keyPlaceholder = "Key",
  valuePlaceholder = "Value",
  showDescription = false,
  emptyLabel = "No items configured yet.",
  addLabel = "Add Row",
  suggestions,
}: KeyValueEditorProps) {
  const handleUpdate = (
    id: string,
    field: keyof KeyValueRow,
    val: string | boolean
  ) => {
    onChange(
      rows.map((r) => (r.id === id ? { ...r, [field]: val } : r))
    );
  };

  const handleAdd = (preset?: { key: string; value: string }) => {
    onChange([
      ...rows,
      {
        id: createId(),
        key: preset?.key ?? "",
        value: preset?.value ?? "",
        description: "",
        enabled: true,
      },
    ]);
  };

  const handleRemove = (id: string) => {
    onChange(rows.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {suggestions?.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => handleAdd({ key: s.key, value: s.value })}
              className="rounded-lg border border-slate-700/80 bg-slate-900/70 px-2 py-1 font-mono text-[10px] text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
            >
              + {s.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleAdd()}
          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-300 transition hover:bg-cyan-500/20"
        >
          <Plus className="h-3.5 w-3.5" />
          {addLabel}
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/35 px-4 py-6 text-center text-xs text-slate-400">
          {emptyLabel}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800/90 bg-slate-950/50">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-900/60 text-[11px] font-medium text-slate-400">
                <th className="w-10 px-2.5 py-2 text-center">On</th>
                <th className="px-2.5 py-2">{keyPlaceholder}</th>
                <th className="px-2.5 py-2">{valuePlaceholder}</th>
                {showDescription ? <th className="px-2.5 py-2">Description</th> : null}
                <th className="w-10 px-2 py-2 text-center">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className={row.enabled ? "" : "opacity-50"}
                >
                  <td className="px-2.5 py-1.5 text-center">
                    <input
                      type="checkbox"
                      checked={row.enabled}
                      onChange={(e) =>
                        handleUpdate(row.id, "enabled", e.target.checked)
                      }
                      aria-label={`Toggle ${row.key || "row"}`}
                      className="h-3.5 w-3.5 accent-cyan-400"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={row.key}
                      onChange={(e) => handleUpdate(row.id, "key", e.target.value)}
                      placeholder={keyPlaceholder}
                      className="w-full rounded-md border border-transparent bg-slate-900/70 px-2 py-1 font-mono text-xs text-slate-100 outline-none focus:border-cyan-400/60"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={row.value}
                      onChange={(e) => handleUpdate(row.id, "value", e.target.value)}
                      placeholder={valuePlaceholder}
                      className="w-full rounded-md border border-transparent bg-slate-900/70 px-2 py-1 font-mono text-xs text-cyan-200 outline-none focus:border-cyan-400/60"
                    />
                  </td>
                  {showDescription ? (
                    <td className="px-2 py-1.5">
                      <input
                        type="text"
                        value={row.description ?? ""}
                        onChange={(e) =>
                          handleUpdate(row.id, "description", e.target.value)
                        }
                        placeholder="Optional note"
                        className="w-full rounded-md border border-transparent bg-slate-900/70 px-2 py-1 text-xs text-slate-300 outline-none focus:border-cyan-400/60"
                      />
                    </td>
                  ) : null}
                  <td className="px-2 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemove(row.id)}
                      aria-label={`Remove ${row.key || "row"}`}
                      className="rounded-md p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

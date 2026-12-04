"use client";

import React, { useMemo, useState } from "react";
import {
  Bookmark,
  Clock,
  FolderKanban,
  Play,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { useApiStore } from "@/store/useApiStore";
import { METHOD_STYLES, getStatusCategoryColor } from "@/lib/http-utils";
import type { SidebarTab } from "@/types/api";

const TABS: { id: SidebarTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "collections", label: "Collections", icon: FolderKanban },
  { id: "history", label: "History", icon: Clock },
  { id: "saved", label: "Saved", icon: Bookmark },
  { id: "settings", label: "Settings", icon: Settings },
];

export function StudioSidebar() {
  const {
    sidebarTab,
    setSidebarTab,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    collections,
    savedRequests,
    history,
    settings,
    loadSavedRequest,
    deleteSavedRequest,
    createCollection,
    loadHistoryItem,
    deleteHistoryItem,
    clearHistory,
    updateSettings,
    resetAllLocalData,
  } = useApiStore();

  const [historySearch, setHistorySearch] = useState("");
  const [savedSearch, setSavedSearch] = useState("");
  const [newColName, setNewColName] = useState("");
  const [showNewColForm, setShowNewColForm] = useState(false);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (h) =>
        h.url.toLowerCase().includes(q) ||
        h.method.toLowerCase().includes(q) ||
        String(h.status ?? "").includes(q)
    );
  }, [history, historySearch]);

  const filteredSaved = useMemo(() => {
    const q = savedSearch.trim().toLowerCase();
    if (!q) return savedRequests;
    return savedRequests.filter(
      (s) =>
        s.request.name.toLowerCase().includes(q) ||
        s.request.url.toLowerCase().includes(q) ||
        s.request.method.toLowerCase().includes(q)
    );
  }, [savedRequests, savedSearch]);

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    createCollection(newColName, "Custom endpoint group");
    setNewColName("");
    setShowNewColForm(false);
  };

  const sidebarContent = (
    <aside className="glass-panel flex h-full flex-col overflow-hidden rounded-2xl">
      {/* Navigation Rail */}
      <div className="grid grid-cols-4 border-b border-slate-800/80 bg-slate-950/50 p-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = sidebarTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSidebarTab(tab.id)}
              className={`flex flex-col items-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-medium transition ${
                active
                  ? "bg-blue-500/20 text-cyan-300 shadow-[inset_0_0_0_1px_rgba(56,189,248,0.35)]"
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panel Body */}
      <div className="flex-1 overflow-y-auto p-3">
        {sidebarTab === "collections" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-wide text-slate-300">
                API Collections
              </h2>
              <button
                type="button"
                onClick={() => setShowNewColForm((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-[11px] font-medium text-cyan-300 transition hover:bg-cyan-500/20"
              >
                <Plus className="h-3 w-3" />
                New
              </button>
            </div>

            {showNewColForm && (
              <form
                onSubmit={handleCreateCollection}
                className="space-y-2 rounded-xl border border-slate-700/70 bg-slate-950/70 p-2.5"
              >
                <input
                  type="text"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="Collection name..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-cyan-400"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowNewColForm(false)}
                    className="rounded-lg px-2 py-1 text-[11px] text-slate-400 hover:text-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-500"
                  >
                    Create
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {collections.map((col) => {
                const items = savedRequests.filter(
                  (r) => r.collectionId === col.id
                );
                return (
                  <div
                    key={col.id}
                    className="rounded-xl border border-slate-800/90 bg-slate-950/45 p-2.5"
                  >
                    <div className="mb-1.5 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-100">
                          {col.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {col.description}
                        </p>
                      </div>
                      <span className="rounded-md bg-slate-800/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                        {items.length}
                      </span>
                    </div>

                    {items.length === 0 ? (
                      <p className="py-1.5 text-[11px] text-slate-500">
                        No requests in this collection yet.
                      </p>
                    ) : (
                      <ul className="space-y-1">
                        {items.map((item) => {
                          const style = METHOD_STYLES[item.request.method];
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => loadSavedRequest(item)}
                                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-slate-800/70"
                              >
                                <span
                                  className={`w-14 shrink-0 rounded border px-1 py-0.5 text-center font-mono text-[10px] font-semibold ${style.badge}`}
                                >
                                  {item.request.method}
                                </span>
                                <span className="truncate text-xs text-slate-200">
                                  {item.request.name}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {sidebarTab === "history" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold tracking-wide text-slate-300">
                Request History ({history.length})
              </h2>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[11px] font-medium text-rose-300 transition hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear all
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search history URL or method..."
                aria-label="Search request history"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/75 py-2 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
              />
            </div>

            {filteredHistory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs text-slate-400">
                {history.length === 0
                  ? "Send a request to record non-secret telemetry here."
                  : "No history entries match your filter."}
              </div>
            ) : (
              <ul className="space-y-2">
                {filteredHistory.map((entry) => {
                  const style = METHOD_STYLES[entry.method];
                  const statusColor = getStatusCategoryColor(entry.status);
                  return (
                    <li
                      key={entry.id}
                      className="group rounded-xl border border-slate-800/80 bg-slate-950/55 p-2.5 transition hover:border-cyan-500/35"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${style.badge}`}
                        >
                          {entry.method}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${statusColor}`}
                          >
                            {entry.status ?? entry.errorKind.toUpperCase()}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {entry.durationMs}ms
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => loadHistoryItem(entry, false)}
                        className="mt-1.5 block w-full truncate text-left font-mono text-[11px] text-slate-200 hover:text-cyan-300"
                        title={entry.url}
                      >
                        {entry.url}
                      </button>

                      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                        <span>
                          {new Date(entry.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => loadHistoryItem(entry, true)}
                            title="Re-run request"
                            className="inline-flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-medium text-cyan-300 hover:bg-cyan-500/20"
                          >
                            <Play className="h-2.5 w-2.5" />
                            Run
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteHistoryItem(entry.id)}
                            aria-label="Delete history item"
                            className="rounded-md p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {sidebarTab === "saved" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-wide text-slate-300">
                Saved Requests ({savedRequests.length})
              </h2>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={savedSearch}
                onChange={(e) => setSavedSearch(e.target.value)}
                placeholder="Filter saved requests..."
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/75 py-2 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
              />
            </div>

            <ul className="space-y-2">
              {filteredSaved.map((item) => {
                const style = METHOD_STYLES[item.request.method];
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/55 p-2.5 hover:border-cyan-500/35"
                  >
                    <button
                      type="button"
                      onClick={() => loadSavedRequest(item)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${style.badge}`}
                        >
                          {item.request.method}
                        </span>
                        <span className="truncate text-xs font-medium text-slate-100">
                          {item.request.name}
                        </span>
                      </div>
                      <p className="mt-1 truncate font-mono text-[10px] text-slate-400">
                        {item.request.url}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedRequest(item.id)}
                      aria-label={`Delete ${item.request.name}`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {sidebarTab === "settings" && (
          <div className="space-y-4 text-xs">
            <h2 className="text-xs font-semibold tracking-wide text-slate-300">
              Workbench Settings
            </h2>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/55 p-3">
              <label className="block space-y-1.5">
                <span className="text-slate-300">Request Timeout (ms)</span>
                <input
                  type="number"
                  min={1000}
                  max={60000}
                  step={500}
                  value={settings.timeoutMs}
                  onChange={(e) =>
                    updateSettings({
                      timeoutMs: Math.min(
                        Math.max(Number(e.target.value) || 15000, 1000),
                        60000
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-100 outline-none focus:border-cyan-400"
                />
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">Show 3D Telemetry Stage</span>
                <input
                  type="checkbox"
                  checked={settings.show3DHero}
                  onChange={(e) =>
                    updateSettings({ show3DHero: e.target.checked })
                  }
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">Low-Power 2D Fallback</span>
                <input
                  type="checkbox"
                  checked={settings.lowPowerMode}
                  onChange={(e) =>
                    updateSettings({ lowPowerMode: e.target.checked })
                  }
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">Mask Secrets in cURL</span>
                <input
                  type="checkbox"
                  checked={settings.maskSecretsInCurl}
                  onChange={(e) =>
                    updateSettings({ maskSecretsInCurl: e.target.checked })
                  }
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">Warn External Credentials</span>
                <input
                  type="checkbox"
                  checked={settings.warnOnExternalCredentials}
                  onChange={(e) =>
                    updateSettings({
                      warnOnExternalCredentials: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-200">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-300">
                <ShieldAlert className="h-3.5 w-3.5" />
                Zero-Secret LocalStorage Policy
              </div>
              Bearer tokens, Basic passwords, and API keys stay strictly in volatile
              memory and are never persisted to browser storage.
            </div>

            <button
              type="button"
              onClick={resetAllLocalData}
              className="w-full rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
            >
              Reset Local History & Collections
            </button>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden h-full lg:block">{sidebarContent}</div>

      {/* Mobile slide-over drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col p-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close mobile sidebar"
              className="mb-2 inline-flex items-center self-end rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="min-h-0 flex-1">{sidebarContent}</div>
          </div>
        </div>
      )}
    </>
  );
}

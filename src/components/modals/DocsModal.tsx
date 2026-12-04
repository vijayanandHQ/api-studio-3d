"use client";

import React from "react";
import { BookOpen, Globe, Keyboard, Lock, Server, X } from "lucide-react";
import { useApiStore } from "@/store/useApiStore";

export function DocsModal() {
  const { docsModalOpen, setDocsModalOpen } = useApiStore();
  if (!docsModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="API Studio 3D Documentation and Browser Network Guide"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
    >
      <div className="glass-panel glass-panel-glow relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 text-slate-200">
        <button
          type="button"
          onClick={() => setDocsModalOpen(false)}
          aria-label="Close documentation"
          className="absolute right-4 top-4 rounded-lg border border-slate-700 bg-slate-900/80 p-1.5 text-slate-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5 text-cyan-300">
          <BookOpen className="h-5 w-5" />
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
            API Studio 3D — Documentation & Network Rules
          </h2>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-slate-300">
          <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="mb-1.5 flex items-center gap-2 font-semibold text-cyan-300">
              <Globe className="h-4 w-4" />
              Direct Browser Execution & CORS
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">
              Requests are dispatched directly from your browser using{" "}
              <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-cyan-200">
                fetch()
              </code>
              . There is intentionally no open server-side proxy. External APIs must send
              valid{" "}
              <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-cyan-200">
                Access-Control-Allow-Origin
              </code>{" "}
              headers to be readable in the browser. Forbidden browser headers like{" "}
              <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-cyan-200">
                Host
              </code>{" "}
              or{" "}
              <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-cyan-200">
                User-Agent
              </code>{" "}
              are managed by the browser network stack.
            </p>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="mb-1.5 flex items-center gap-2 font-semibold text-violet-300">
              <Server className="h-4 w-4" />
              Built-in Local Mock Endpoints
            </h3>
            <ul className="space-y-1.5 font-mono text-xs text-slate-300">
              <li>
                <span className="text-cyan-300">/api/mock/users</span> — Supports GET,
                POST, PUT, PATCH, DELETE, HEAD, OPTIONS with query filters.
              </li>
              <li>
                <span className="text-cyan-300">/api/mock/echo</span> — Echoes method,
                non-secret headers, query params, JSON, form, and multipart bodies.
              </li>
              <li>
                <span className="text-cyan-300">/api/mock/status/404?delay=500</span> —
                Simulates custom HTTP status codes and latency.
              </li>
            </ul>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="mb-1.5 flex items-center gap-2 font-semibold text-emerald-300">
              <Lock className="h-4 w-4" />
              Secret & Credential Protection
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">
              Bearer tokens, Basic Auth passwords, API keys, and sensitive headers are
              kept strictly in volatile memory and stripped before saving to{" "}
              <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-cyan-200">
                localStorage
              </code>
              . Sending credentials to an external domain triggers a confirmation prompt.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function ShortcutsModal() {
  const { shortcutsModalOpen, setShortcutsModalOpen } = useApiStore();
  if (!shortcutsModalOpen) return null;

  const shortcuts = [
    { keys: "Ctrl / Cmd + Enter", desc: "Send active HTTP request" },
    { keys: "Ctrl / Cmd + K", desc: "Focus request URL bar" },
    { keys: "Ctrl / Cmd + Shift + C", desc: "Copy request as cURL" },
    { keys: "Escape", desc: "Cancel in-flight request or close dialog" },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard Shortcuts"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
    >
      <div className="glass-panel glass-panel-glow relative w-full max-w-md rounded-2xl p-6 text-slate-200">
        <button
          type="button"
          onClick={() => setShortcutsModalOpen(false)}
          aria-label="Close shortcuts"
          className="absolute right-4 top-4 rounded-lg border border-slate-700 bg-slate-900/80 p-1.5 text-slate-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-violet-300">
          <Keyboard className="h-5 w-5" />
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
            Keyboard Shortcuts
          </h2>
        </div>

        <ul className="mt-4 space-y-2.5">
          {shortcuts.map((item) => (
            <li
              key={item.keys}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs"
            >
              <span className="text-slate-300">{item.desc}</span>
              <kbd className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-[11px] text-cyan-300">
                {item.keys}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

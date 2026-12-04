"use client";

import React from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { useApiStore } from "@/store/useApiStore";

export function ExternalCredWarningModal() {
  const { pendingExternalWarning, confirmExternalSend, cancelExternalSend } =
    useApiStore();

  if (!pendingExternalWarning) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="ext-cred-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
    >
      <div className="glass-panel glass-panel-glow w-full max-w-md rounded-2xl border border-amber-500/40 p-6 text-slate-200">
        <div className="flex items-center gap-2.5 text-amber-300">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <h2
            id="ext-cred-title"
            className="font-[family-name:var(--font-display)] text-base font-semibold text-white"
          >
            External Credential Warning
          </h2>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-300">
          You are about to transmit active authentication credentials (Bearer token,
          Basic Auth, API Key, or sensitive header) to an external domain:
        </p>

        <div className="mt-2.5 rounded-xl border border-amber-500/30 bg-slate-950/80 px-3 py-2 font-mono text-xs text-amber-200">
          {pendingExternalWarning.targetHost}
        </div>

        <p className="mt-2.5 text-[11px] text-slate-400">
          Verify you trust this destination before sending credentials.
        </p>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={cancelExternalSend}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void confirmExternalSend()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Trust & Send
          </button>
        </div>
      </div>
    </div>
  );
}

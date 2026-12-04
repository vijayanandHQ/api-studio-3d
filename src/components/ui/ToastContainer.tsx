"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import { useApiStore } from "@/store/useApiStore";

export function ToastContainer() {
  const { toasts, dismissToast } = useApiStore();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.variant === "success"
              ? CheckCircle2
              : toast.variant === "error"
              ? AlertCircle
              : toast.variant === "warning"
              ? AlertTriangle
              : Info;

          const borderColor =
            toast.variant === "success"
              ? "border-emerald-400/40 text-emerald-300"
              : toast.variant === "error"
              ? "border-rose-400/40 text-rose-300"
              : toast.variant === "warning"
              ? "border-amber-400/40 text-amber-300"
              : "border-cyan-400/40 text-cyan-300";

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className={`glass-panel pointer-events-auto flex items-start gap-2.5 rounded-xl border p-3 shadow-xl ${borderColor}`}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-100">
                  {toast.title}
                </p>
                {toast.description ? (
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                    {toast.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded p-0.5 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

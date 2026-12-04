"use client";

import React, { Component, Suspense, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronDown, ChevronUp, Cpu, Sparkles } from "lucide-react";
import type { HttpMethod, TelemetryPhase } from "@/types/api";
import { METHOD_STYLES } from "@/lib/http-utils";

const LazyTelemetryScene = dynamic(
  () => import("@/components/three/ApiTelemetryScene"),
  {
    ssr: false,
    loading: () => <StaticOrbitalFallback label="Initializing WebGL telemetry..." />,
  }
);

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticOrbitalFallback({ label }: { label?: string }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950/90 via-blue-950/35 to-violet-950/40">
      <svg
        viewBox="0 0 260 260"
        className="h-44 w-44 opacity-80"
        aria-hidden="true"
      >
        <circle
          cx="130"
          cy="130"
          r="98"
          fill="none"
          stroke="rgba(56,189,248,0.28)"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
        <ellipse
          cx="130"
          cy="130"
          rx="112"
          ry="44"
          transform="rotate(-22 130 130)"
          fill="none"
          stroke="rgba(139,92,246,0.45)"
          strokeWidth="1.2"
        />
        <ellipse
          cx="130"
          cy="130"
          rx="112"
          ry="44"
          transform="rotate(28 130 130)"
          fill="none"
          stroke="rgba(6,182,212,0.4)"
          strokeWidth="1.2"
        />
        <polygon
          points="130,68 178,108 160,170 100,170 82,108"
          fill="rgba(59,130,246,0.16)"
          stroke="#38BDF8"
          strokeWidth="1.5"
        />
        <circle cx="130" cy="130" r="8" fill="#06B6D4" />
      </svg>
      {label ? (
        <span className="absolute bottom-2.5 right-3 rounded-full border border-cyan-400/25 bg-slate-950/75 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
          {label}
        </span>
      ) : null}
    </div>
  );
}

interface Hero3DStageProps {
  phase: TelemetryPhase;
  method: HttpMethod;
  expanded: boolean;
  onToggleExpanded: () => void;
  lowPowerMode: boolean;
  lastStatus: number | null;
  lastDurationMs: number | null;
}

export function Hero3DStage({
  phase,
  method,
  expanded,
  onToggleExpanded,
  lowPowerMode,
  lastStatus,
  lastDurationMs,
}: Hero3DStageProps) {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
    if (typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setPrefersReducedMotion(mq.matches);
      const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      mq.addEventListener("change", listener);
      return () => mq.removeEventListener("change", listener);
    }
  }, []);

  const accentHex = METHOD_STYLES[method].hex;
  const shouldRender3D = webglReady === true && !lowPowerMode;

  const statusLabel =
    phase === "sending"
      ? "DISPATCHING PAYLOAD"
      : phase === "success"
      ? `TELEMETRY OK${lastStatus ? ` · ${lastStatus}` : ""}`
      : phase === "error"
      ? "SIGNAL INTERRUPTED"
      : "SPATIAL ENGINE READY";

  return (
    <section
      aria-label="3D Spatial Telemetry Stage"
      className="glass-panel relative overflow-hidden rounded-2xl transition-all duration-300"
    >
      <div
        className={`relative grid grid-cols-1 items-center gap-4 lg:grid-cols-12 ${
          expanded ? "min-h-[195px]" : "min-h-[60px]"
        }`}
      >
        {/* Left HUD narrative */}
        <div
          className={`relative z-10 flex flex-col justify-between px-4 sm:px-6 ${
            expanded ? "py-4 lg:col-span-6" : "py-2.5 lg:col-span-9"
          }`}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-cyan-300">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  phase === "sending"
                    ? "animate-ping bg-sky-400"
                    : phase === "error"
                    ? "bg-rose-400"
                    : phase === "success"
                    ? "bg-emerald-400"
                    : "bg-cyan-400"
                }`}
              />
              {statusLabel}
            </span>
            {lastDurationMs !== null ? (
              <span className="rounded-full border border-slate-700/80 bg-slate-900/70 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                RTT {lastDurationMs} ms
              </span>
            ) : null}
            {!shouldRender3D && webglReady !== null ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] text-violet-300">
                <Cpu className="h-3 w-3" />
                {lowPowerMode ? "2D Low-Power Mode" : "2D Fallback (No WebGL)"}
              </span>
            ) : null}
          </div>

          {expanded ? (
            <div className="mt-2.5 space-y-1.5">
              <h1 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl">
                Spatial HTTP Workbench
              </h1>
              <p className="max-w-xl text-xs leading-relaxed text-slate-300/90 sm:text-sm">
                Inspect endpoints directly from your browser with real-time 3D telemetry,
                Monaco JSON editing, and secret-safe local request history. Move your
                cursor across the viewport to steer the orbital core.
              </p>
            </div>
          ) : null}
        </div>

        {/* Right Interactive 3D Stage */}
        {expanded ? (
          <div className="relative h-[170px] w-full lg:col-span-6 lg:h-[195px]">
            {shouldRender3D ? (
              <WebGLErrorBoundary
                fallback={<StaticOrbitalFallback label="WebGL Fallback Active" />}
              >
                <Suspense
                  fallback={<StaticOrbitalFallback label="Loading 3D Core..." />}
                >
                  <LazyTelemetryScene
                    phase={phase}
                    accentHex={accentHex}
                    reducedMotion={prefersReducedMotion}
                  />
                </Suspense>
              </WebGLErrorBoundary>
            ) : (
              <StaticOrbitalFallback
                label={
                  lowPowerMode
                    ? "Low-Power Vector Mode"
                    : "WebGL Unavailable — 2D Telemetry"
                }
              />
            )}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#0b1226]/90 to-transparent" />
          </div>
        ) : (
          <div className="hidden items-center justify-end pr-14 font-mono text-xs text-slate-400 lg:col-span-3 lg:flex">
            <Sparkles className="mr-1.5 h-3.5 w-3.5 text-cyan-400" />
            3D Stage Minimized
          </div>
        )}

        {/* Collapse / Expand HUD button */}
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-label={expanded ? "Minimize 3D stage" : "Expand 3D stage"}
          className="absolute right-3 top-3 z-20 inline-flex items-center gap-1 rounded-lg border border-slate-700/70 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Compact</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">3D Stage</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}

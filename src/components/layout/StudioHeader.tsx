"use client";

import React from "react";
import {
  BookOpen,
  Keyboard,
  Layers,
  Menu,
  Palette,
  X,
} from "lucide-react";
import { useApiStore } from "@/store/useApiStore";
import { WORKSPACES } from "@/lib/default-data";

export function StudioHeader() {
  const {
    theme,
    cycleTheme,
    activeWorkspaceId,
    setActiveWorkspaceId,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    setDocsModalOpen,
    setShortcutsModalOpen,
  } = useApiStore();

  const themeLabel =
    theme === "cosmic"
      ? "Cosmic"
      : theme === "midnight"
      ? "Midnight"
      : "Arctic";

  return (
    <header className="glass-panel sticky top-0 z-40 border-b border-cyan-500/20 px-3 py-2.5 sm:px-5">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3">
        {/* Left: Mobile Menu + Brand Logo */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            aria-label={mobileSidebarOpen ? "Close sidebar" : "Open sidebar"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300 lg:hidden"
          >
            {mobileSidebarOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>

          <div className="flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-violet-600/25 shadow-[0_0_20px_rgba(6,182,212,0.22)]">
              <svg
                viewBox="0 0 28 28"
                className="h-5 w-5"
                fill="none"
                aria-hidden="true"
              >
                <polygon
                  points="14,3 24,8.5 24,19.5 14,25 4,19.5 4,8.5"
                  stroke="#22D3EE"
                  strokeWidth="1.8"
                  fill="rgba(59,130,246,0.16)"
                />
                <polyline
                  points="4,8.5 14,14 24,8.5"
                  stroke="#A78BFA"
                  strokeWidth="1.5"
                />
                <line
                  x1="14"
                  y1="14"
                  x2="14"
                  y2="25"
                  stroke="#38BDF8"
                  strokeWidth="1.5"
                />
                <circle cx="14" cy="14" r="2.2" fill="#22D3EE" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-white sm:text-lg">
                  API Studio 3D
                </span>
                <span className="hidden rounded-md border border-violet-400/30 bg-violet-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-violet-300 sm:inline-block">
                  v1.0
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-400 sm:block">
                Direct-Browser Spatial HTTP Client
              </p>
            </div>
          </div>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Workspace Selector */}
          <div className="hidden items-center gap-1.5 rounded-xl border border-slate-700/75 bg-slate-950/70 px-2.5 py-1.5 md:flex">
            <Layers className="h-3.5 w-3.5 text-cyan-400" />
            <label htmlFor="workspace-select" className="sr-only">
              Workspace
            </label>
            <select
              id="workspace-select"
              value={activeWorkspaceId}
              onChange={(e) => setActiveWorkspaceId(e.target.value)}
              className="bg-transparent text-xs font-medium text-slate-200 outline-none"
            >
              {WORKSPACES.map((ws) => (
                <option
                  key={ws.id}
                  value={ws.id}
                  className="bg-slate-900 text-slate-100"
                >
                  {ws.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setDocsModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/75 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
          >
            <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Docs & CORS</span>
          </button>

          <button
            type="button"
            onClick={() => setShortcutsModalOpen(true)}
            title="Keyboard Shortcuts"
            aria-label="Keyboard Shortcuts"
            className="hidden items-center gap-1.5 rounded-xl border border-slate-700/75 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-violet-400/50 hover:text-violet-300 sm:inline-flex"
          >
            <Keyboard className="h-3.5 w-3.5 text-violet-400" />
            <span className="hidden lg:inline">Shortcuts</span>
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            title={`Theme: ${themeLabel} (click to switch)`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/75 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-400/50 hover:text-blue-300"
          >
            <Palette className="h-3.5 w-3.5 text-blue-400" />
            <span className="hidden sm:inline">{themeLabel}</span>
          </button>

          <a
            href="https://github.com/vijayanandHQ/api-studio-3d"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub Repository"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/75 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5 fill-current"
              aria-hidden="true"
            >
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
            <span className="hidden md:inline">GitHub</span>
          </a>
        </div>
      </div>
    </header>
  );
}

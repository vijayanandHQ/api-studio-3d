"use client";

import React from "react";
import dynamic from "next/dynamic";

const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-56 items-center justify-center rounded-xl border border-slate-800 bg-slate-950/80 font-mono text-xs text-slate-400">
        Loading Monaco JSON Editor...
      </div>
    ),
  }
);

interface MonacoJsonEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function MonacoJsonEditor({ value, onChange }: MonacoJsonEditorProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0b1226]">
      <MonacoEditor
        height="220px"
        defaultLanguage="json"
        theme="vs-dark"
        value={value}
        onChange={(next) => onChange(next ?? "")}
        options={{
          minimap: { enabled: false },
          fontSize: 12,
          fontFamily: "var(--font-mono), monospace",
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
          tabSize: 2,
          automaticLayout: true,
          padding: { top: 10, bottom: 10 },
          renderLineHighlight: "gutter",
        }}
      />
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Loader2,
  Radar,
  Search,
  Sparkles,
} from "lucide-react";
import { useApiStore } from "@/store/useApiStore";
import { formatBytes, getStatusCategoryColor } from "@/lib/http-utils";
import type { ResponseTab } from "@/types/api";
import { JsonTreeViewer } from "@/components/response/JsonTreeViewer";

function renderHighlightedRaw(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);
  if (parts.length <= 1) return text;
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={idx} className="rounded bg-amber-400/35 px-0.5 text-amber-100">
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export function ResponseViewer() {
  const {
    response,
    isSending,
    responseTab,
    setResponseTab,
    pushToast,
    sendRequest,
  } = useApiStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const prettyText = useMemo(() => {
    if (!response) return "";
    if (response.isJson && response.parsedJson !== null) {
      return JSON.stringify(response.parsedJson, null, 2);
    }
    return response.bodyText;
  }, [response]);

  const matchCount = useMemo(() => {
    if (!response || !searchQuery.trim()) return 0;
    const escaped = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "gi");
    const source =
      responseTab === "headers"
        ? response.headers.map((h) => `${h.key}: ${h.value}`).join("\n")
        : responseTab === "pretty"
        ? prettyText
        : response.bodyText;
    return (source.match(regex) ?? []).length;
  }, [response, searchQuery, responseTab, prettyText]);

  const handleCopyResponse = async () => {
    if (!response) return;
    const content = response.isJson ? prettyText : response.bodyText;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      pushToast({ title: "Response copied", variant: "success" });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      pushToast({ title: "Failed to copy response", variant: "error" });
    }
  };

  const handleDownloadResponse = () => {
    if (!response) return;
    const isJson = response.isJson;
    const content = isJson ? prettyText : response.bodyText;
    const ext = isJson ? "json" : "txt";
    const mime = isJson ? "application/json" : "text/plain";
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `api-studio-response-${Date.now()}.${ext}`;
    anchor.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: `Downloaded response.${ext}`,
      variant: "success",
    });
  };

  const tabs: { id: ResponseTab; label: string; badge?: number }[] = [
    { id: "pretty", label: "Pretty JSON" },
    { id: "raw", label: "Raw" },
    { id: "preview", label: "Preview" },
    {
      id: "headers",
      label: "Headers",
      badge: response ? response.headers.length : undefined,
    },
  ];

  return (
    <section
      aria-label="HTTP Response Viewer"
      className="glass-panel flex min-h-[340px] flex-col rounded-2xl p-4 sm:p-5"
    >
      {/* Header Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold text-slate-100">
            Response Telemetry
          </h2>

          {response ? (
            <>
              <span
                className={`rounded-lg border px-2 py-0.5 font-mono text-xs font-semibold ${getStatusCategoryColor(
                  response.status || null
                )}`}
              >
                {response.status > 0
                  ? `${response.status} ${response.statusText}`
                  : response.statusText}
              </span>
              <span className="rounded-lg border border-slate-800 bg-slate-950/75 px-2 py-0.5 font-mono text-xs text-cyan-300">
                {response.durationMs} ms
              </span>
              <span className="rounded-lg border border-slate-800 bg-slate-950/75 px-2 py-0.5 font-mono text-xs text-slate-300">
                {formatBytes(response.sizeBytes)}
              </span>
            </>
          ) : null}
        </div>

        {response && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search response..."
                aria-label="Search within response"
                className="w-40 rounded-xl border border-slate-700/80 bg-slate-950/75 py-1.5 pl-8 pr-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400 sm:w-52"
              />
              {searchQuery.trim() ? (
                <span className="absolute right-2 top-1.5 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                  {matchCount}
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => void handleCopyResponse()}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-900/75 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>Copy</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadResponse}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-900/75 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-violet-400/50 hover:text-violet-300"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>
          </div>
        )}
      </div>

      {/* Loading State */}
      {isSending ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-cyan-400/40 bg-cyan-500/10">
            <Loader2 className="h-6 w-6 animate-spin text-cyan-300" />
          </div>
          <p className="font-mono text-xs text-cyan-200">
            Awaiting response from target endpoint...
          </p>
        </div>
      ) : !response ? (
        /* Empty State */
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-500/10 text-cyan-300">
            <Radar className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-200">
              Ready to inspect HTTP telemetry
            </p>
            <p className="max-w-md text-xs text-slate-400">
              Send the preloaded{" "}
              <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-cyan-300">
                /api/mock/users
              </code>{" "}
              request or enter any CORS-enabled endpoint URL above.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void sendRequest()}
            className="mt-1 inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-1.5 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Run Sample Request
          </button>
        </div>
      ) : (
        /* Response Body & Tabs */
        <div className="mt-3 flex flex-1 flex-col">
          {/* Error Banner (Network / CORS / Timeout / HTTP 4xx-5xx / Malformed JSON) */}
          {(response.errorMessage ||
            !response.ok ||
            response.jsonError) && (
            <div
              role="alert"
              className="mb-3 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <div className="space-y-0.5">
                <p className="font-semibold text-rose-100">
                  {response.errorMessage
                    ? `${response.errorKind.toUpperCase()} Error`
                    : response.jsonError
                    ? "Malformed JSON Response"
                    : `HTTP ${response.status} ${response.statusText}`}
                </p>
                <p className="text-[11px] leading-relaxed text-rose-200/90">
                  {response.errorMessage ??
                    response.jsonError ??
                    "The server returned a non-2xx status code. Inspect the payload below."}
                </p>
              </div>
            </div>
          )}

          {/* Response Tabs */}
          <div className="border-b border-slate-800/80">
            <div className="flex flex-wrap gap-1">
              {tabs.map((tab) => {
                const active = responseTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setResponseTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition ${
                      active
                        ? "border-cyan-400 text-cyan-300"
                        : "border-transparent text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.badge !== undefined ? (
                      <span className="rounded-md bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                        {tab.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex-1 rounded-xl border border-slate-800/90 bg-slate-950/75 p-3">
            {responseTab === "pretty" && (
              <>
                {response.isJson && response.parsedJson !== null ? (
                  <JsonTreeViewer
                    data={response.parsedJson}
                    searchQuery={searchQuery}
                  />
                ) : response.bodyText ? (
                  <pre className="max-h-[460px] overflow-auto whitespace-pre-wrap break-words font-mono text-xs leading-6 text-slate-200">
                    {renderHighlightedRaw(response.bodyText, searchQuery)}
                  </pre>
                ) : (
                  <p className="py-8 text-center font-mono text-xs text-slate-500">
                    Empty response body ({response.status || "No body"}).
                  </p>
                )}
              </>
            )}

            {responseTab === "raw" && (
              <pre className="max-h-[460px] overflow-auto whitespace-pre-wrap break-words font-mono text-xs leading-6 text-slate-200">
                {response.bodyText
                  ? renderHighlightedRaw(response.bodyText, searchQuery)
                  : "(Empty response body)"}
              </pre>
            )}

            {responseTab === "preview" && (
              <div className="space-y-2">
                {response.contentType.toLowerCase().includes("text/html") &&
                response.bodyText ? (
                  <iframe
                    title="Sandboxed HTML Response Preview"
                    sandbox=""
                    srcDoc={response.bodyText}
                    className="h-[380px] w-full rounded-lg border border-slate-800 bg-white"
                  />
                ) : response.isJson ? (
                  <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap font-mono text-xs leading-6 text-cyan-100">
                    {prettyText}
                  </pre>
                ) : (
                  <div className="max-h-[420px] overflow-auto whitespace-pre-wrap font-mono text-xs leading-6 text-slate-200">
                    {response.bodyText || "Nothing to preview."}
                  </div>
                )}
              </div>
            )}

            {responseTab === "headers" && (
              <div className="max-h-[420px] overflow-auto">
                {response.headers.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-500">
                    No readable response headers exposed.
                  </p>
                ) : (
                  <table className="w-full border-collapse text-left font-mono text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                        <th className="py-2 pr-4">Header</th>
                        <th className="py-2">Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {response.headers.map((h) => (
                        <tr key={h.key}>
                          <td className="py-2 pr-4 align-top font-semibold text-cyan-300">
                            {renderHighlightedRaw(h.key, searchQuery)}
                          </td>
                          <td className="break-all py-2 text-slate-200">
                            {renderHighlightedRaw(h.value, searchQuery)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileUp,
  Info,
  Loader2,
  Plus,
  RotateCcw,
  Send,
  Shield,
  Sparkles,
  Square,
  Trash2,
} from "lucide-react";
import { useApiStore } from "@/store/useApiStore";
import {
  HTTP_METHODS,
  type AuthType,
  type BodyMode,
  type HttpMethod,
  type RequestConfigTab,
} from "@/types/api";
import {
  METHOD_STYLES,
  buildUrlWithParams,
  createId,
  generateCurlCommand,
} from "@/lib/http-utils";
import { validateJsonString } from "@/lib/validation";
import { KeyValueEditor } from "@/components/request/KeyValueEditor";
import { MonacoJsonEditor } from "@/components/request/MonacoJsonEditor";

const BODY_MODES: { id: BodyMode; label: string }[] = [
  { id: "none", label: "None" },
  { id: "json", label: "JSON" },
  { id: "raw", label: "Raw Text" },
  { id: "form-urlencoded", label: "Form URL-Encoded" },
  { id: "multipart", label: "Multipart Form" },
];

const AUTH_TYPES: { id: AuthType; label: string }[] = [
  { id: "none", label: "No Auth" },
  { id: "bearer", label: "Bearer Token" },
  { id: "basic", label: "Basic Auth" },
  { id: "apikey", label: "API Key" },
];

interface RequestBuilderProps {
  urlInputRef: React.RefObject<HTMLInputElement | null>;
}

export function RequestBuilder({ urlInputRef }: RequestBuilderProps) {
  const {
    draft,
    isSending,
    urlValidationError,
    requestConfigTab,
    collections,
    settings,
    setMethod,
    setUrl,
    setRequestName,
    setParams,
    setHeaders,
    setBodyMode,
    setJsonBody,
    setRawBody,
    setFormUrlEncoded,
    setMultipartRows,
    setAuth,
    setRequestConfigTab,
    sendRequest,
    cancelRequest,
    clearRequest,
    formatJsonBody,
    saveCurrentRequest,
    pushToast,
  } = useApiStore();

  const [showSecret, setShowSecret] = useState(false);
  const [selectedSaveCollection, setSelectedSaveCollection] = useState(
    collections[0]?.id ?? ""
  );
  const [copiedCurl, setCopiedCurl] = useState(false);

  const methodStyle = METHOD_STYLES[draft.method];

  const jsonValidation = useMemo(
    () => validateJsonString(draft.jsonBody),
    [draft.jsonBody]
  );

  const effectiveUrlPreview = useMemo(
    () => buildUrlWithParams(draft.url, draft.params),
    [draft.url, draft.params]
  );

  const enabledParamsCount = draft.params.filter((p) => p.enabled && p.key.trim()).length;
  const enabledHeadersCount = draft.headers.filter((h) => h.enabled && h.key.trim()).length;
  const bodyHasContent =
    draft.method !== "GET" &&
    draft.method !== "HEAD" &&
    draft.bodyMode !== "none";

  const handleCopyCurl = async () => {
    const cmd = generateCurlCommand(draft, settings.maskSecretsInCurl);
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCurl(true);
      pushToast({
        title: "cURL copied to clipboard",
        description: settings.maskSecretsInCurl
          ? "Secrets masked in cURL output."
          : "Full credentials included in cURL.",
        variant: "success",
      });
      setTimeout(() => setCopiedCurl(false), 1800);
    } catch {
      pushToast({
        title: "Clipboard unavailable",
        description: "Copy permission was denied by the browser.",
        variant: "error",
      });
    }
  };

  const handleAddMultipartRow = () => {
    setMultipartRows([
      ...draft.multipartRows,
      {
        id: createId(),
        key: "",
        value: "",
        fieldType: "text",
        enabled: true,
      },
    ]);
  };

  const handleMultipartFileChange = async (id: string, file: File | null) => {
    if (!file) return;
    const text = await file.text();
    setMultipartRows(
      draft.multipartRows.map((row) =>
        row.id === id
          ? { ...row, fileName: file.name, fileContent: text }
          : row
      )
    );
  };

  const configTabs: {
    id: RequestConfigTab;
    label: string;
    badge?: string | number;
  }[] = [
    {
      id: "params",
      label: "Params",
      badge: enabledParamsCount > 0 ? enabledParamsCount : undefined,
    },
    {
      id: "headers",
      label: "Headers",
      badge: enabledHeadersCount > 0 ? enabledHeadersCount : undefined,
    },
    {
      id: "body",
      label: "Body",
      badge: bodyHasContent ? draft.bodyMode.toUpperCase() : undefined,
    },
    {
      id: "auth",
      label: "Authentication",
      badge: draft.auth.type !== "none" ? draft.auth.type.toUpperCase() : undefined,
    },
  ];

  return (
    <section
      aria-label="HTTP Request Builder"
      className="glass-panel rounded-2xl p-4 sm:p-5"
    >
      {/* Top Request Metadata & Action Toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <input
            type="text"
            value={draft.name}
            onChange={(e) => setRequestName(e.target.value)}
            aria-label="Request name"
            className="w-full max-w-xs truncate rounded-lg border border-transparent bg-slate-950/50 px-2.5 py-1 font-[family-name:var(--font-display)] text-sm font-semibold text-slate-100 outline-none transition hover:border-slate-700 focus:border-cyan-400/60"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="flex items-center overflow-hidden rounded-xl border border-slate-700/75 bg-slate-900/75">
            <select
              aria-label="Target collection"
              value={selectedSaveCollection}
              onChange={(e) => setSelectedSaveCollection(e.target.value)}
              className="hidden bg-transparent px-2 py-1.5 text-[11px] text-slate-300 outline-none sm:block"
            >
              <option value="" className="bg-slate-900">
                Unassigned
              </option>
              {collections.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900">
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                saveCurrentRequest(selectedSaveCollection || null)
              }
              className="inline-flex items-center gap-1.5 border-l border-slate-700/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800 hover:text-cyan-300"
            >
              <BookmarkPlus className="h-3.5 w-3.5 text-cyan-400" />
              <span>Save</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyCurl()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/75 bg-slate-900/75 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
          >
            {copiedCurl ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-violet-400" />
            )}
            <span>cURL</span>
          </button>

          <button
            type="button"
            onClick={clearRequest}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700/75 bg-slate-900/75 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-400/40 hover:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* URL Bar + Method Selector + Send Button */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendRequest();
        }}
        className="flex flex-col gap-2 sm:flex-row sm:items-stretch"
      >
        <div className="flex flex-1 items-stretch overflow-hidden rounded-xl border border-slate-700/85 bg-slate-950/85 focus-within:border-cyan-400/70 focus-within:shadow-[0_0_20px_rgba(6,182,212,0.18)]">
          <label htmlFor="http-method-select" className="sr-only">
            HTTP Method
          </label>
          <select
            id="http-method-select"
            value={draft.method}
            onChange={(e) => setMethod(e.target.value as HttpMethod)}
            className={`cursor-pointer border-r border-slate-800 bg-slate-900/90 px-3 py-2.5 font-mono text-xs font-bold outline-none sm:text-sm ${methodStyle.text}`}
          >
            {HTTP_METHODS.map((m) => (
              <option
                key={m}
                value={m}
                className="bg-slate-900 font-mono text-slate-100"
              >
                {m}
              </option>
            ))}
          </select>

          <input
            ref={urlInputRef}
            type="text"
            value={draft.url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://api.example.com/v1/resource or /api/mock/users"
            aria-label="Request URL"
            className="min-w-0 flex-1 bg-transparent px-3 py-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 outline-none sm:text-sm"
          />
        </div>

        <div className="flex gap-2">
          {isSending ? (
            <button
              type="button"
              onClick={cancelRequest}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-400/50 bg-rose-500/20 px-5 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/30 sm:flex-none sm:text-sm"
            >
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Cancel</span>
              <Square className="h-3 w-3 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_rgba(59,130,246,0.35)] transition hover:brightness-110 active:scale-[0.99] sm:flex-none sm:text-sm"
            >
              <Send className="h-4 w-4" />
              <span>Send Request</span>
            </button>
          )}
        </div>
      </form>

      {/* URL Validation or Live Query Preview */}
      {urlValidationError ? (
        <div
          role="alert"
          className="mt-2 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{urlValidationError}</span>
        </div>
      ) : effectiveUrlPreview ? (
        <div className="mt-2 flex items-center gap-2 truncate px-1 font-mono text-[11px] text-slate-400">
          <span className="text-slate-500">Target:</span>
          <span className="truncate text-cyan-300/90">{effectiveUrlPreview}</span>
        </div>
      ) : null}

      {/* Request Config Tabs */}
      <div className="mt-4 border-b border-slate-800/80">
        <div className="flex flex-wrap gap-1">
          {configTabs.map((tab) => {
            const active = requestConfigTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRequestConfigTab(tab.id)}
                className={`inline-flex items-center gap-1.5 border-b-2 px-3.5 py-2 text-xs font-medium transition ${
                  active
                    ? "border-cyan-400 text-cyan-300"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined ? (
                  <span className="rounded-md bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {requestConfigTab === "params" && (
          <KeyValueEditor
            rows={draft.params}
            onChange={setParams}
            keyPlaceholder="Param key"
            valuePlaceholder="Param value"
            showDescription
            addLabel="Add Parameter"
            emptyLabel="No query parameters configured. Add one to build the query string automatically."
          />
        )}

        {requestConfigTab === "headers" && (
          <div className="space-y-3">
            <KeyValueEditor
              rows={draft.headers}
              onChange={setHeaders}
              keyPlaceholder="Header name"
              valuePlaceholder="Header value"
              addLabel="Add Header"
              emptyLabel="No custom headers added."
              suggestions={[
                {
                  label: "JSON Content-Type",
                  key: "Content-Type",
                  value: "application/json",
                },
                {
                  label: "Accept JSON",
                  key: "Accept",
                  value: "application/json",
                },
                {
                  label: "No-Cache",
                  key: "Cache-Control",
                  value: "no-cache",
                },
              ]}
            />
            <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Info className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              Browsers control forbidden headers (such as Host, Content-Length, and
              Origin) automatically.
            </p>
          </div>
        )}

        {requestConfigTab === "body" && (
          <div className="space-y-3">
            {(draft.method === "GET" || draft.method === "HEAD") && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                <Info className="h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  {draft.method} requests do not transmit a request body in browser{" "}
                  <code className="font-mono">fetch()</code>. Switch to POST, PUT, or
                  PATCH to send payloads.
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {BODY_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setBodyMode(m.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      draft.bodyMode === m.id
                        ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                        : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {draft.bodyMode === "json" && (
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-[11px] ${
                      jsonValidation.valid ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {jsonValidation.valid ? "Valid JSON" : "Invalid JSON"}
                  </span>
                  <button
                    type="button"
                    onClick={formatJsonBody}
                    className="inline-flex items-center gap-1 rounded-lg border border-violet-400/40 bg-violet-500/15 px-2.5 py-1 text-xs font-medium text-violet-200 transition hover:bg-violet-500/25"
                  >
                    <Sparkles className="h-3 w-3" />
                    Format JSON
                  </button>
                </div>
              )}
            </div>

            {draft.bodyMode === "none" && (
              <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/35 px-4 py-6 text-center text-xs text-slate-400">
                This request does not have a body. Choose JSON, Raw Text, Form
                URL-Encoded, or Multipart Form above.
              </div>
            )}

            {draft.bodyMode === "json" && (
              <div className="space-y-1.5">
                <MonacoJsonEditor
                  value={draft.jsonBody}
                  onChange={setJsonBody}
                />
                {!jsonValidation.valid && jsonValidation.error ? (
                  <p className="font-mono text-[11px] text-rose-400">
                    {jsonValidation.error}
                  </p>
                ) : null}
              </div>
            )}

            {draft.bodyMode === "raw" && (
              <textarea
                value={draft.rawBody}
                onChange={(e) => setRawBody(e.target.value)}
                rows={8}
                placeholder="Enter raw text payload..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950/80 p-3 font-mono text-xs text-slate-100 outline-none focus:border-cyan-400"
              />
            )}

            {draft.bodyMode === "form-urlencoded" && (
              <KeyValueEditor
                rows={draft.formUrlEncoded}
                onChange={setFormUrlEncoded}
                keyPlaceholder="Field name"
                valuePlaceholder="Field value"
                addLabel="Add Field"
                emptyLabel="No form URL-encoded fields configured."
              />
            )}

            {draft.bodyMode === "multipart" && (
              <div className="space-y-2.5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddMultipartRow}
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Multipart Field
                  </button>
                </div>

                {draft.multipartRows.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-800 p-5 text-center text-xs text-slate-400">
                    No multipart fields configured.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {draft.multipartRows.map((row) => (
                      <div
                        key={row.id}
                        className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/55 p-2.5"
                      >
                        <input
                          type="checkbox"
                          checked={row.enabled}
                          onChange={(e) =>
                            setMultipartRows(
                              draft.multipartRows.map((r) =>
                                r.id === row.id
                                  ? { ...r, enabled: e.target.checked }
                                  : r
                              )
                            )
                          }
                          className="h-3.5 w-3.5 accent-cyan-400"
                        />
                        <input
                          type="text"
                          value={row.key}
                          onChange={(e) =>
                            setMultipartRows(
                              draft.multipartRows.map((r) =>
                                r.id === row.id
                                  ? { ...r, key: e.target.value }
                                  : r
                              )
                            )
                          }
                          placeholder="Field key"
                          className="min-w-[130px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-100 outline-none focus:border-cyan-400"
                        />
                        <select
                          value={row.fieldType}
                          onChange={(e) =>
                            setMultipartRows(
                              draft.multipartRows.map((r) =>
                                r.id === row.id
                                  ? {
                                      ...r,
                                      fieldType: e.target.value as
                                        | "text"
                                        | "file",
                                    }
                                  : r
                              )
                            )
                          }
                          className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200 outline-none"
                        >
                          <option value="text">Text</option>
                          <option value="file">File</option>
                        </select>

                        {row.fieldType === "text" ? (
                          <input
                            type="text"
                            value={row.value}
                            onChange={(e) =>
                              setMultipartRows(
                                draft.multipartRows.map((r) =>
                                  r.id === row.id
                                    ? { ...r, value: e.target.value }
                                    : r
                                )
                              )
                            }
                            placeholder="Field value"
                            className="min-w-[160px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-cyan-200 outline-none focus:border-cyan-400"
                          />
                        ) : (
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400">
                            <FileUp className="h-3.5 w-3.5 text-cyan-400" />
                            <span>{row.fileName || "Choose file..."}</span>
                            <input
                              type="file"
                              className="sr-only"
                              onChange={(e) =>
                                void handleMultipartFileChange(
                                  row.id,
                                  e.target.files?.[0] ?? null
                                )
                              }
                            />
                          </label>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setMultipartRows(
                              draft.multipartRows.filter((r) => r.id !== row.id)
                            )
                          }
                          aria-label="Delete multipart row"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {requestConfigTab === "auth" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {AUTH_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAuth({ type: t.id })}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    draft.auth.type === t.id
                      ? "border-violet-400/55 bg-violet-500/15 text-violet-200"
                      : "border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {draft.auth.type === "none" && (
              <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/35 px-4 py-5 text-xs text-slate-400">
                No authentication headers or tokens will be attached to this request.
              </div>
            )}

            {draft.auth.type === "bearer" && (
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/55 p-3.5">
                <label className="block text-xs font-medium text-slate-300">
                  Bearer Token
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type={showSecret ? "text" : "password"}
                    value={draft.auth.bearerToken}
                    onChange={(e) => setAuth({ bearerToken: e.target.value })}
                    placeholder="Enter token (kept in memory only)"
                    autoComplete="off"
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((v) => !v)}
                    aria-label={showSecret ? "Hide token" : "Reveal token"}
                    className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:text-white"
                  >
                    {showSecret ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {draft.auth.type === "basic" && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-950/55 p-3.5 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs">
                  <span className="text-slate-300">Username</span>
                  <input
                    type="text"
                    value={draft.auth.basicUsername}
                    onChange={(e) => setAuth({ basicUsername: e.target.value })}
                    autoComplete="off"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="text-slate-300">Password</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type={showSecret ? "text" : "password"}
                      value={draft.auth.basicPassword}
                      onChange={(e) => setAuth({ basicPassword: e.target.value })}
                      autoComplete="off"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-cyan-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret((v) => !v)}
                      aria-label={showSecret ? "Hide password" : "Reveal password"}
                      className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300"
                    >
                      {showSecret ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </label>
              </div>
            )}

            {draft.auth.type === "apikey" && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-950/55 p-3.5 sm:grid-cols-3">
                <label className="space-y-1.5 text-xs">
                  <span className="text-slate-300">Key Name</span>
                  <input
                    type="text"
                    value={draft.auth.apiKeyName}
                    onChange={(e) => setAuth({ apiKeyName: e.target.value })}
                    placeholder="X-API-Key"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="text-slate-300">Key Value</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type={showSecret ? "text" : "password"}
                      value={draft.auth.apiKeyValue}
                      onChange={(e) => setAuth({ apiKeyValue: e.target.value })}
                      placeholder="Secret value"
                      autoComplete="off"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-cyan-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret((v) => !v)}
                      aria-label={showSecret ? "Hide key" : "Reveal key"}
                      className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300"
                    >
                      {showSecret ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="text-slate-300">Add To</span>
                  <select
                    value={draft.auth.apiKeyLocation}
                    onChange={(e) =>
                      setAuth({
                        apiKeyLocation: e.target.value as "header" | "query",
                      })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-400"
                  >
                    <option value="header">Header</option>
                    <option value="query">Query Param</option>
                  </select>
                </label>
              </div>
            )}

            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
              <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>
                Credentials stay strictly in session memory and are excluded from
                LocalStorage history and saved requests.
              </span>
            </div>

            {draft.auth.type === "apikey" &&
              draft.auth.apiKeyLocation === "query" && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                  <Code2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>
                    Note: Query-parameter API keys appear in target server URLs. Use
                    Header placement whenever the API supports it.
                  </span>
                </div>
              )}
          </div>
        )}
      </div>
    </section>
  );
}

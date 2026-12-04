import type {
  AuthConfig,
  HttpMethod,
  KeyValueRow,
  RequestDraft,
} from "@/types/api";
import { isSensitiveHeaderKey } from "@/lib/validation";

export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const METHOD_STYLES: Record<
  HttpMethod,
  { badge: string; text: string; glow: string; hex: string }
> = {
  GET: {
    badge: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
    text: "text-cyan-400",
    glow: "shadow-[0_0_16px_rgba(6,182,212,0.25)]",
    hex: "#06B6D4",
  },
  POST: {
    badge: "bg-violet-500/15 text-violet-300 border-violet-400/35",
    text: "text-violet-400",
    glow: "shadow-[0_0_16px_rgba(139,92,246,0.25)]",
    hex: "#8B5CF6",
  },
  PUT: {
    badge: "bg-amber-500/15 text-amber-300 border-amber-400/35",
    text: "text-amber-400",
    glow: "shadow-[0_0_16px_rgba(245,158,11,0.25)]",
    hex: "#F59E0B",
  },
  PATCH: {
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
    text: "text-emerald-400",
    glow: "shadow-[0_0_16px_rgba(16,185,129,0.25)]",
    hex: "#10B981",
  },
  DELETE: {
    badge: "bg-rose-500/15 text-rose-300 border-rose-400/35",
    text: "text-rose-400",
    glow: "shadow-[0_0_16px_rgba(244,63,94,0.25)]",
    hex: "#F43F5E",
  },
  HEAD: {
    badge: "bg-sky-500/15 text-sky-300 border-sky-400/35",
    text: "text-sky-400",
    glow: "shadow-[0_0_16px_rgba(56,189,248,0.25)]",
    hex: "#38BDF8",
  },
  OPTIONS: {
    badge: "bg-indigo-500/15 text-indigo-300 border-indigo-400/35",
    text: "text-indigo-400",
    glow: "shadow-[0_0_16px_rgba(99,102,241,0.25)]",
    hex: "#6366F1",
  },
};

export function buildUrlWithParams(
  baseUrl: string,
  params: KeyValueRow[],
  auth?: AuthConfig
): string {
  const trimmed = baseUrl.trim();
  if (!trimmed) return "";

  const [beforeHash, hashPart] = trimmed.split("#");
  const [pathOnly] = beforeHash.split("?");

  const search = new URLSearchParams();
  for (const row of params) {
    if (row.enabled && row.key.trim().length > 0) {
      search.append(row.key.trim(), row.value);
    }
  }

  if (
    auth &&
    auth.type === "apikey" &&
    auth.apiKeyLocation === "query" &&
    auth.apiKeyName.trim().length > 0 &&
    auth.apiKeyValue.trim().length > 0
  ) {
    search.set(auth.apiKeyName.trim(), auth.apiKeyValue.trim());
  }

  const qs = search.toString();
  const hashSuffix = hashPart !== undefined ? `#${hashPart}` : "";
  return `${pathOnly}${qs ? `?${qs}` : ""}${hashSuffix}`;
}

export function extractParamsFromUrl(rawUrl: string): KeyValueRow[] {
  const queryIndex = rawUrl.indexOf("?");
  if (queryIndex === -1) return [];
  const hashIndex = rawUrl.indexOf("#", queryIndex);
  const querySegment =
    hashIndex === -1
      ? rawUrl.slice(queryIndex + 1)
      : rawUrl.slice(queryIndex + 1, hashIndex);

  if (!querySegment) return [];
  const search = new URLSearchParams(querySegment);
  const rows: KeyValueRow[] = [];
  search.forEach((value, key) => {
    rows.push({
      id: createId(),
      key,
      value,
      description: "",
      enabled: true,
    });
  });
  return rows;
}

export function encodeBasicAuth(username: string, password: string): string {
  const raw = `${username}:${password}`;
  const bytes = new TextEncoder().encode(raw);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

export function buildEffectiveHeaders(
  draft: RequestDraft,
  options?: { redactSecrets?: boolean }
): Record<string, string> {
  const redact = options?.redactSecrets ?? false;
  const result: Record<string, string> = {};

  for (const row of draft.headers) {
    if (!row.enabled || !row.key.trim()) continue;
    const key = row.key.trim();
    result[key] =
      redact && isSensitiveHeaderKey(key) && row.value ? "<REDACTED>" : row.value;
  }

  const hasContentType = Object.keys(result).some(
    (k) => k.toLowerCase() === "content-type"
  );

  if (draft.method !== "GET" && draft.method !== "HEAD") {
    if (draft.bodyMode === "json" && !hasContentType) {
      result["Content-Type"] = "application/json";
    } else if (draft.bodyMode === "raw" && !hasContentType) {
      result["Content-Type"] = "text/plain; charset=utf-8";
    } else if (draft.bodyMode === "form-urlencoded" && !hasContentType) {
      result["Content-Type"] = "application/x-www-form-urlencoded";
    }
  }

  if (draft.auth.type === "bearer" && draft.auth.bearerToken.trim()) {
    result["Authorization"] = redact
      ? "Bearer <REDACTED>"
      : `Bearer ${draft.auth.bearerToken.trim()}`;
  } else if (
    draft.auth.type === "basic" &&
    (draft.auth.basicUsername.trim() || draft.auth.basicPassword.trim())
  ) {
    result["Authorization"] = redact
      ? "Basic <REDACTED>"
      : `Basic ${encodeBasicAuth(
          draft.auth.basicUsername,
          draft.auth.basicPassword
        )}`;
  } else if (
    draft.auth.type === "apikey" &&
    draft.auth.apiKeyLocation === "header" &&
    draft.auth.apiKeyName.trim() &&
    draft.auth.apiKeyValue.trim()
  ) {
    result[draft.auth.apiKeyName.trim()] = redact
      ? "<REDACTED>"
      : draft.auth.apiKeyValue.trim();
  }

  return result;
}

function escapeShellSingleQuote(val: string): string {
  return `'${val.replace(/'/g, `'\\''`)}'`;
}

export function generateCurlCommand(
  draft: RequestDraft,
  maskSecrets: boolean
): string {
  const effectiveAuth: AuthConfig = maskSecrets
    ? {
        ...draft.auth,
        bearerToken: draft.auth.bearerToken ? "<REDACTED>" : "",
        basicPassword: draft.auth.basicPassword ? "<REDACTED>" : "",
        apiKeyValue: draft.auth.apiKeyValue ? "<REDACTED>" : "",
      }
    : draft.auth;

  let finalUrl = buildUrlWithParams(draft.url, draft.params, effectiveAuth);
  if (finalUrl.startsWith("/") && typeof window !== "undefined") {
    finalUrl = `${window.location.origin}${finalUrl}`;
  }

  const lines: string[] = [
    `curl -X ${draft.method} ${escapeShellSingleQuote(finalUrl)}`,
  ];

  const headers = buildEffectiveHeaders(draft, { redactSecrets: maskSecrets });
  for (const [k, v] of Object.entries(headers)) {
    lines.push(`  -H ${escapeShellSingleQuote(`${k}: ${v}`)}`);
  }

  if (draft.method !== "GET" && draft.method !== "HEAD") {
    if (draft.bodyMode === "json" && draft.jsonBody.trim()) {
      lines.push(`  -d ${escapeShellSingleQuote(draft.jsonBody)}`);
    } else if (draft.bodyMode === "raw" && draft.rawBody.trim()) {
      lines.push(`  -d ${escapeShellSingleQuote(draft.rawBody)}`);
    } else if (draft.bodyMode === "form-urlencoded") {
      const params = new URLSearchParams();
      draft.formUrlEncoded
        .filter((r) => r.enabled && r.key.trim())
        .forEach((r) => params.append(r.key.trim(), r.value));
      const encoded = params.toString();
      if (encoded) {
        lines.push(`  --data-urlencode ${escapeShellSingleQuote(encoded)}`);
      }
    } else if (draft.bodyMode === "multipart") {
      draft.multipartRows
        .filter((r) => r.enabled && r.key.trim())
        .forEach((r) => {
          if (r.fieldType === "file") {
            lines.push(
              `  -F ${escapeShellSingleQuote(
                `${r.key.trim()}=@${r.fileName || "file.txt"}`
              )}`
            );
          } else {
            lines.push(
              `  -F ${escapeShellSingleQuote(`${r.key.trim()}=${r.value}`)}`
            );
          }
        });
    }
  }

  return lines.join(" \\\n");
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getStatusCategoryColor(status: number | null): string {
  if (!status) return "text-slate-300 bg-slate-500/15 border-slate-500/30";
  if (status >= 200 && status < 300) {
    return "text-emerald-300 bg-emerald-500/15 border-emerald-400/35";
  }
  if (status >= 300 && status < 400) {
    return "text-cyan-300 bg-cyan-500/15 border-cyan-400/35";
  }
  if (status >= 400 && status < 500) {
    return "text-amber-300 bg-amber-500/15 border-amber-400/35";
  }
  return "text-rose-300 bg-rose-500/15 border-rose-400/35";
}

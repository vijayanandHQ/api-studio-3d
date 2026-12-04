import { z } from "zod";
import type { AuthConfig, KeyValueRow } from "@/types/api";

const FORBIDDEN_PROTOCOLS = ["javascript:", "data:", "vbscript:", "file:"];

export const urlSchema = z
  .string()
  .trim()
  .min(1, "Enter a request URL (for example, /api/mock/users or https://api.github.com).")
  .refine(
    (value) => {
      const lower = value.toLowerCase();
      return !FORBIDDEN_PROTOCOLS.some((proto) => lower.startsWith(proto));
    },
    { message: "Unsupported or unsafe URL protocol." }
  )
  .refine(
    (value) => {
      if (value.startsWith("/")) {
        return value.length > 1 && !value.startsWith("//");
      }
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    {
      message:
        "Enter a valid http:// or https:// URL, or a relative mock endpoint path like /api/mock/users.",
    }
  );

export function validateRequestUrl(rawUrl: string): {
  valid: boolean;
  error: string | null;
} {
  const result = urlSchema.safeParse(rawUrl);
  if (result.success) {
    return { valid: true, error: null };
  }
  return {
    valid: false,
    error: result.error.issues[0]?.message ?? "Invalid URL",
  };
}

export function validateJsonString(value: string): {
  valid: boolean;
  error: string | null;
  formatted: string | null;
} {
  if (!value.trim()) {
    return { valid: true, error: null, formatted: "" };
  }
  try {
    const parsed: unknown = JSON.parse(value);
    return {
      valid: true,
      error: null,
      formatted: JSON.stringify(parsed, null, 2),
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : "Invalid JSON syntax",
      formatted: null,
    };
  }
}

export function resolveTargetUrl(rawUrl: string, currentOrigin?: string): URL | null {
  try {
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("/")) {
      const base =
        currentOrigin ??
        (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");
      return new URL(trimmed, base);
    }
    return new URL(trimmed);
  } catch {
    return null;
  }
}

export function isExternalDomainUrl(rawUrl: string, currentOrigin?: string): boolean {
  const origin =
    currentOrigin ??
    (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");
  const target = resolveTargetUrl(rawUrl, origin);
  if (!target) return false;
  return target.origin !== origin;
}

const SECRET_HEADER_KEYS = new Set([
  "authorization",
  "x-api-key",
  "api-key",
  "x-auth-token",
  "proxy-authorization",
  "cookie",
  "set-cookie",
]);

const SECRET_PARAM_PATTERN = /(token|key|secret|password|passwd|auth|credential|signature)/i;

export function isSensitiveHeaderKey(key: string): boolean {
  return SECRET_HEADER_KEYS.has(key.trim().toLowerCase());
}

export function isSensitiveParamKey(key: string): boolean {
  return SECRET_PARAM_PATTERN.test(key.trim());
}

export function hasActiveCredentials(auth: AuthConfig, headers: KeyValueRow[]): boolean {
  if (auth.type === "bearer" && auth.bearerToken.trim().length > 0) return true;
  if (
    auth.type === "basic" &&
    (auth.basicUsername.trim().length > 0 || auth.basicPassword.trim().length > 0)
  ) {
    return true;
  }
  if (auth.type === "apikey" && auth.apiKeyValue.trim().length > 0) return true;

  return headers.some(
    (h) => h.enabled && h.key.trim() && h.value.trim() && isSensitiveHeaderKey(h.key)
  );
}

export function sanitizeUrlForHistory(rawUrl: string): string {
  const target = resolveTargetUrl(rawUrl);
  if (!target) return rawUrl;

  const isRelative = rawUrl.trim().startsWith("/");
  const cleanParams = new URLSearchParams();

  target.searchParams.forEach((value, key) => {
    if (isSensitiveParamKey(key)) {
      cleanParams.set(key, "[REDACTED]");
    } else {
      cleanParams.set(key, value);
    }
  });

  const query = cleanParams.toString();
  const pathPart = `${target.pathname}${query ? `?${query}` : ""}${target.hash}`;
  return isRelative ? pathPart : `${target.origin}${pathPart}`;
}

export function sanitizeHeadersForStorage(headers: KeyValueRow[]): KeyValueRow[] {
  return headers.map((row) =>
    isSensitiveHeaderKey(row.key)
      ? { ...row, value: row.value ? "" : "" }
      : row
  );
}

export function sanitizeParamsForStorage(params: KeyValueRow[]): KeyValueRow[] {
  return params.map((row) =>
    isSensitiveParamKey(row.key)
      ? { ...row, value: row.value ? "" : "" }
      : row
  );
}

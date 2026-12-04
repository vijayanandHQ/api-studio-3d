import { NextRequest, NextResponse } from "next/server";

const SENSITIVE_HEADERS = new Set([
  "authorization",
  "x-api-key",
  "api-key",
  "cookie",
  "set-cookie",
  "proxy-authorization",
]);

function isSensitiveOrPlatformHeader(name: string): boolean {
  const lower = name.toLowerCase();
  if (SENSITIVE_HEADERS.has(lower)) return true;
  if (lower.startsWith("x-vercel-")) return true;
  if (/(token|secret|signature|key|auth|credential)/i.test(lower)) return true;
  return false;
}

async function handleEcho(req: NextRequest) {
  const url = new URL(req.url);
  const query: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });

  const receivedHeaders: Record<string, string> = {};
  req.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower.startsWith("x-vercel-")) {
      return;
    }
    if (isSensitiveOrPlatformHeader(key)) {
      receivedHeaders[key] = `[REDACTED:${value.length} chars received]`;
    } else {
      receivedHeaders[key] = value;
    }
  });

  if (req.method === "HEAD") {
    return new NextResponse(null, {
      status: 200,
      headers: {
        "X-Echo-Method": "HEAD",
        "X-Echo-Timestamp": new Date().toISOString(),
      },
    });
  }

  let bodyPreview: unknown = null;
  const contentType = req.headers.get("content-type") ?? "";

  if (req.method !== "GET" && req.method !== "OPTIONS") {
    if (contentType.includes("multipart/form-data")) {
      try {
        const form = await req.formData();
        const entries: Record<string, unknown> = {};
        form.forEach((val, key) => {
          if (typeof val === "string") {
            entries[key] = val;
          } else {
            entries[key] = {
              type: "file",
              name: val.name,
              size: val.size,
              mimeType: val.type,
            };
          }
        });
        bodyPreview = { kind: "multipart/form-data", fields: entries };
      } catch {
        bodyPreview = { kind: "multipart/form-data", error: "Failed to parse form data" };
      }
    } else {
      const rawText = await req.text();
      if (contentType.includes("application/x-www-form-urlencoded")) {
        const parsed = new URLSearchParams(rawText);
        const fields: Record<string, string> = {};
        parsed.forEach((v, k) => {
          fields[k] = v;
        });
        bodyPreview = { kind: "form-urlencoded", fields };
      } else if (contentType.includes("application/json")) {
        try {
          bodyPreview = rawText ? JSON.parse(rawText) : null;
        } catch {
          bodyPreview = { kind: "malformed-json", rawText };
        }
      } else {
        bodyPreview = rawText || null;
      }
    }
  }

  return NextResponse.json(
    {
      ok: true,
      echoedAt: new Date().toISOString(),
      method: req.method,
      pathname: url.pathname,
      query,
      headers: receivedHeaders,
      body: bodyPreview,
    },
    {
      status: 200,
      headers:
        req.method === "OPTIONS"
          ? { Allow: "GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS" }
          : undefined,
    }
  );
}

export const GET = handleEcho;
export const POST = handleEcho;
export const PUT = handleEcho;
export const PATCH = handleEcho;
export const DELETE = handleEcho;
export const HEAD = handleEcho;
export const OPTIONS = handleEcho;

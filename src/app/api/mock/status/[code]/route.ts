import { NextRequest, NextResponse } from "next/server";

const STATUS_MESSAGES: Record<number, string> = {
  200: "OK",
  201: "Created",
  202: "Accepted",
  204: "No Content",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  422: "Unprocessable Entity",
  429: "Too Many Requests",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable",
};

async function handleStatus(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const parsedCode = Number.parseInt(code, 10);
  const statusCode =
    Number.isFinite(parsedCode) && parsedCode >= 200 && parsedCode <= 599
      ? parsedCode
      : 400;

  const url = new URL(req.url);
  const delayRaw = Number.parseInt(url.searchParams.get("delay") ?? "0", 10);
  const delayMs = Number.isFinite(delayRaw)
    ? Math.min(Math.max(delayRaw, 0), 10000)
    : 0;

  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  if (statusCode === 204 || req.method === "HEAD") {
    return new NextResponse(null, {
      status: statusCode,
      statusText: STATUS_MESSAGES[statusCode] ?? "Mock Status",
    });
  }

  const isSuccess = statusCode >= 200 && statusCode < 300;
  return NextResponse.json(
    {
      ok: isSuccess,
      status: statusCode,
      statusText: STATUS_MESSAGES[statusCode] ?? "Mock Status",
      delayMs,
      method: req.method,
      message: isSuccess
        ? "Simulated success response from API Studio 3D local mock."
        : "Simulated error response for testing error highlighting and status badges.",
      timestamp: new Date().toISOString(),
    },
    {
      status: statusCode,
      statusText: STATUS_MESSAGES[statusCode] ?? "Mock Status",
    }
  );
}

export const GET = handleStatus;
export const POST = handleStatus;
export const PUT = handleStatus;
export const PATCH = handleStatus;
export const DELETE = handleStatus;
export const HEAD = handleStatus;
export const OPTIONS = handleStatus;

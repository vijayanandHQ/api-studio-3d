import { NextRequest, NextResponse } from "next/server";

interface MockUser {
  id: string;
  name: string;
  role: string;
  clearance: string;
  active: boolean;
}

const SEED_USERS: MockUser[] = [
  { id: "usr-101", name: "Aria Vance", role: "engineer", clearance: "orbit-3", active: true },
  { id: "usr-102", name: "Kaelen Sol", role: "architect", clearance: "orbit-5", active: true },
  { id: "usr-103", name: "Mina Patel", role: "engineer", clearance: "orbit-4", active: true },
  { id: "usr-104", name: "Devon Cross", role: "analyst", clearance: "orbit-2", active: false },
  { id: "usr-105", name: "Sora Takahashi", role: "engineer", clearance: "orbit-4", active: true },
  { id: "usr-106", name: "Elena Rostova", role: "security", clearance: "orbit-5", active: true },
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role")?.trim().toLowerCase();
  const id = searchParams.get("id")?.trim();
  const limitRaw = searchParams.get("limit");
  const limit = limitRaw ? Math.min(Math.max(Number(limitRaw) || 10, 1), 50) : 50;

  let filtered = SEED_USERS;
  if (id) {
    filtered = filtered.filter((u) => u.id === id);
    if (filtered.length === 0) {
      return NextResponse.json(
        { ok: false, error: `User ${id} not found` },
        { status: 404 }
      );
    }
    return NextResponse.json({
      ok: true,
      method: "GET",
      user: filtered[0],
      timestamp: new Date().toISOString(),
    });
  }

  if (role) {
    filtered = filtered.filter((u) => u.role.toLowerCase() === role);
  }

  return NextResponse.json({
    ok: true,
    method: "GET",
    count: filtered.slice(0, limit).length,
    totalAvailable: filtered.length,
    filters: { role: role ?? null, limit },
    users: filtered.slice(0, limit),
    timestamp: new Date().toISOString(),
  });
}

async function parseJsonSafe(req: NextRequest): Promise<{ data: Record<string, unknown> | null; error: string | null }> {
  try {
    const text = await req.text();
    if (!text.trim()) return { data: {}, error: null };
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return { data: null, error: "Request body must be a JSON object." };
    }
    return { data: parsed as Record<string, unknown>, error: null };
  } catch {
    return { data: null, error: "Malformed JSON payload." };
  }
}

export async function POST(req: NextRequest) {
  const { data, error } = await parseJsonSafe(req);
  if (error || !data) {
    return NextResponse.json({ ok: false, error }, { status: 400 });
  }
  const created: MockUser = {
    id: `usr-${Math.floor(200 + Math.random() * 799)}`,
    name: typeof data.name === "string" && data.name.trim() ? data.name.trim() : "Unnamed Operator",
    role: typeof data.role === "string" && data.role.trim() ? data.role.trim() : "engineer",
    clearance: typeof data.clearance === "string" ? data.clearance : "orbit-1",
    active: typeof data.active === "boolean" ? data.active : true,
  };
  return NextResponse.json(
    {
      ok: true,
      method: "POST",
      message: "Mock user created (stateless local mock).",
      user: created,
      timestamp: new Date().toISOString(),
    },
    { status: 201 }
  );
}

export async function PUT(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "usr-101";
  const { data, error } = await parseJsonSafe(req);
  if (error || !data) {
    return NextResponse.json({ ok: false, error }, { status: 400 });
  }
  return NextResponse.json({
    ok: true,
    method: "PUT",
    message: `Replaced user ${id} (stateless mock).`,
    user: { id, ...data },
    timestamp: new Date().toISOString(),
  });
}

export async function PATCH(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "usr-101";
  const existing = SEED_USERS.find((u) => u.id === id) ?? SEED_USERS[0];
  const { data, error } = await parseJsonSafe(req);
  if (error || !data) {
    return NextResponse.json({ ok: false, error }, { status: 400 });
  }
  return NextResponse.json({
    ok: true,
    method: "PATCH",
    message: `Updated fields on ${existing.id} (stateless mock).`,
    user: { ...existing, ...data, id: existing.id },
    timestamp: new Date().toISOString(),
  });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "usr-104";
  return NextResponse.json({
    ok: true,
    method: "DELETE",
    deletedId: id,
    message: `Resource ${id} marked deleted (stateless mock).`,
    timestamp: new Date().toISOString(),
  });
}

export async function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "X-Mock-Total-Users": String(SEED_USERS.length),
      "X-API-Studio-Mock": "users-v1",
    },
  });
}

export async function OPTIONS() {
  return NextResponse.json(
    {
      ok: true,
      allowedMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"],
      description: "API Studio 3D Local Mock Users Endpoint",
    },
    {
      status: 200,
      headers: {
        Allow: "GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS",
      },
    }
  );
}

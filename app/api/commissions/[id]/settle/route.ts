import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/db";

function parseId(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  const id = Number(raw);
  return Number.isFinite(id) ? id : null;
}

function resolveId(request: Request) {
  try {
    const pathname = new URL(request.url).pathname;
    const parts = pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 2];
    return parseId(last);
  } catch {
    return null;
  }
}

export async function POST(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid commission id" }, { status: 400 });
    }

    const body = await request.json();
    const isSettled = Boolean(body.is_settled);

    const updated = await prisma.commission.update({
      where: { id },
      data: { is_settled: isSettled },
      select: { is_settled: true },
    });

    return NextResponse.json({ is_settled: updated.is_settled });
  } catch (error) {
    console.error("Toggle settle failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update settle";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

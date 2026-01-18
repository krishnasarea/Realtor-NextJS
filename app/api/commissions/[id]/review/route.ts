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
    const field = String(body.field || "");
    const allowed = [
      "google_review_client",
      "google_review_spouse",
      "zillow_review_client",
      "zillow_review_spouse",
    ];
    if (!allowed.includes(field)) {
      return NextResponse.json({ error: "Invalid review field" }, { status: 400 });
    }

    const existing = await prisma.commission.findUnique({
      where: { id },
      select: { [field]: true } as any,
    });
    if (!existing) {
      return NextResponse.json({ error: "Commission not found" }, { status: 404 });
    }

    const nextValue = !Boolean((existing as any)[field]);
    const updated = await prisma.commission.update({
      where: { id },
      data: { [field]: nextValue } as any,
      select: { [field]: true } as any,
    });

    return NextResponse.json({ field, value: (updated as any)[field] });
  } catch (error) {
    console.error("Toggle review failed:", error);
    const message = error instanceof Error ? error.message : "Failed to toggle review";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

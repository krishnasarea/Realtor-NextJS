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
    const last = parts[parts.length - 1];
    return parseId(last);
  } catch {
    return null;
  }
}

export async function GET(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid date id" }, { status: 400 });
    }
    const date = await prisma.dynamicDate.findUnique({ where: { id } });
    if (!date) {
      return NextResponse.json({ error: "Date not found" }, { status: 404 });
    }
    return NextResponse.json(date);
  } catch (error) {
    console.error("Fetch date failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch date";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid date id" }, { status: 400 });
    }
    const body = await request.json();
    const title = (body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Date name is required." }, { status: 400 });
    }
    const existing = await prisma.dynamicDate.findFirst({
      where: {
        title,
        NOT: { id },
      },
    });
    if (existing) {
      return NextResponse.json({ error: "Date name must be unique." }, { status: 400 });
    }
    const date = await prisma.dynamicDate.update({
      where: { id },
      data: {
        title,
        show: Boolean(body.show),
      },
    });
    return NextResponse.json(date);
  } catch (error) {
    console.error("Update date failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update date";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid date id" }, { status: 400 });
    }
    await prisma.dynamicDate.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete date failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete date";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

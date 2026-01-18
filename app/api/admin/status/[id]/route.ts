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
      return NextResponse.json({ error: "Invalid status id" }, { status: 400 });
    }
    const status = await prisma.status.findUnique({ where: { id } });
    if (!status) {
      return NextResponse.json({ error: "Status not found" }, { status: 404 });
    }
    return NextResponse.json(status);
  } catch (error) {
    console.error("Fetch status failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid status id" }, { status: 400 });
    }
    const body = await request.json();
    const label = (body.system_lable || body.system_label || body.status || "").trim();
    if (!label) {
      return NextResponse.json({ error: "Status name is required." }, { status: 400 });
    }
    const existing = await prisma.status.findFirst({
      where: {
        system_lable: label,
        NOT: { id },
      },
    });
    if (existing) {
      return NextResponse.json({ error: "Status name must be unique." }, { status: 400 });
    }
    const status = await prisma.status.update({
      where: { id },
      data: { system_lable: label },
    });
    return NextResponse.json(status);
  } catch (error) {
    console.error("Update status failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid status id" }, { status: 400 });
    }
    await prisma.status.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete status failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

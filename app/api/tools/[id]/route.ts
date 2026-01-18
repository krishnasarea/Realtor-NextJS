import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";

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
      return NextResponse.json({ error: "Invalid tool id" }, { status: 400 });
    }
    const tool = await prisma.tool.findUnique({ where: { id } });
    if (!tool) {
      return NextResponse.json({ error: "Tool not found" }, { status: 404 });
    }
    return NextResponse.json(tool);
  } catch (error) {
    console.error("Fetch tool failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch tool";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid tool id" }, { status: 400 });
    }
    const body = await request.json();
    const name = String(body.name || "").trim();
    const status = String(body.status || "").trim();

    if (!name) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    const tool = await prisma.tool.update({
      where: { id },
      data: {
        name,
        status: status || "available",
      },
    });

    return NextResponse.json(tool);
  } catch (error) {
    console.error("Update tool failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update tool";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid tool id" }, { status: 400 });
    }
    await prisma.tool.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete tool failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete tool";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

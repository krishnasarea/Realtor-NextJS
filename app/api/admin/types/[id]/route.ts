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
      return NextResponse.json({ error: "Invalid type id" }, { status: 400 });
    }
    const type = await prisma.type.findUnique({ where: { id } });
    if (!type || type.isDelete) {
      return NextResponse.json({ error: "Type not found" }, { status: 404 });
    }
    return NextResponse.json(type);
  } catch (error) {
    console.error("Fetch type failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch type";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid type id" }, { status: 400 });
    }
    const body = await request.json();
    const label = (body.system_lable || body.type || "").trim();
    if (!label) {
      return NextResponse.json({ error: "Type name is required." }, { status: 400 });
    }
    const existing = await prisma.type.findFirst({
      where: {
        system_lable: label,
        isDelete: 0,
        NOT: { id },
      },
    });
    if (existing) {
      return NextResponse.json({ error: "Type name must be unique." }, { status: 400 });
    }
    const type = await prisma.type.update({
      where: { id },
      data: { system_lable: label },
    });
    return NextResponse.json(type);
  } catch (error) {
    console.error("Update type failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update type";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid type id" }, { status: 400 });
    }
    await prisma.type.update({ where: { id }, data: { isDelete: 1 } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete type failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete type";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

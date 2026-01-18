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
      return NextResponse.json({ error: "Invalid role id" }, { status: 400 });
    }
    const role = await prisma.role.findUnique({ where: { id } });
    if (!role) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 });
    }
    return NextResponse.json(role);
  } catch (error) {
    console.error("Fetch role failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch role";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid role id" }, { status: 400 });
    }
    const body = await request.json();
    const label = (body.system_lable || body.system_label || "").trim();
    if (!label) {
      return NextResponse.json({ error: "Role name is required." }, { status: 400 });
    }
    const existing = await prisma.role.findFirst({
      where: {
        system_lable: label,
        NOT: { id },
      },
    });
    if (existing) {
      return NextResponse.json({ error: "Role name must be unique." }, { status: 400 });
    }
    const role = await prisma.role.update({
      where: { id },
      data: { system_lable: label },
    });
    return NextResponse.json(role);
  } catch (error) {
    console.error("Update role failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update role";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid role id" }, { status: 400 });
    }
    await prisma.role.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete role failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete role";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

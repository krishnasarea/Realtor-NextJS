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
      return NextResponse.json({ error: "Invalid signature id" }, { status: 400 });
    }
    const signature = await prisma.signature.findUnique({ where: { id } });
    if (!signature) {
      return NextResponse.json({ error: "Signature not found" }, { status: 404 });
    }
    return NextResponse.json(signature);
  } catch (error) {
    console.error("Fetch signature failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch signature";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid signature id" }, { status: 400 });
    }
    const body = await request.json();
    const title = (body.title || "").trim();
    const content = body.content || "";
    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required." }, { status: 400 });
    }
    const signature = await prisma.signature.update({
      where: { id },
      data: {
        title,
        content,
        is_default: Boolean(body.is_default),
      },
    });
    if (signature.is_default) {
      await prisma.signature.updateMany({
        where: { id: { not: signature.id } },
        data: { is_default: false },
      });
    }
    return NextResponse.json(signature);
  } catch (error) {
    console.error("Update signature failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update signature";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid signature id" }, { status: 400 });
    }
    await prisma.signature.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete signature failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete signature";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { prisma } from "../../../../../../lib/db";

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
      return NextResponse.json({ error: "Invalid signature id" }, { status: 400 });
    }
    await prisma.signature.updateMany({ data: { is_default: false } });
    const signature = await prisma.signature.update({
      where: { id },
      data: { is_default: true },
    });
    return NextResponse.json(signature);
  } catch (error) {
    console.error("Set default signature failed:", error);
    const message = error instanceof Error ? error.message : "Failed to set default signature";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

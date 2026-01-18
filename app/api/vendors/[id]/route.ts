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
      return NextResponse.json({ error: "Invalid vendor id" }, { status: 400 });
    }
    const vendor = await prisma.vendor.findUnique({ where: { id } });
    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }
    return NextResponse.json(vendor);
  } catch (error) {
    console.error("Fetch vendor failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch vendor";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid vendor id" }, { status: 400 });
    }
    const body = await request.json();
    const name = String(body.name || "").trim();
    const service = String(body.service || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();

    if (!name) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    const vendor = await prisma.vendor.update({
      where: { id },
      data: {
        name,
        service: service || null,
        email: email || null,
        phone: phone || null,
      },
    });

    return NextResponse.json(vendor);
  } catch (error) {
    console.error("Update vendor failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update vendor";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid vendor id" }, { status: 400 });
    }
    await prisma.vendor.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete vendor failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete vendor";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

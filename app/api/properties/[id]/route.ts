import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";

function parseId(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  const id = Number(raw);
  return Number.isFinite(id) ? id : null;
}

function resolveId(request: Request, params?: { id?: string }) {
  const fromParams = parseId(params?.id);
  if (fromParams) return fromParams;
  try {
    const pathname = new URL(request.url).pathname;
    const match = pathname.match(/\/(\d+)(?:\/)?$/);
    if (match && match[1]) {
      return parseId(match[1]);
    }
    const parts = pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    return parseId(last);
  } catch {
    return null;
  }
}

export async function GET(request: Request, context: { params: Promise<{ id?: string }> }) {
  try {
    const params = await context.params;
    const id = resolveId(request, params);
    if (!id) {
      return NextResponse.json(
        { error: `Invalid property id: ${params?.id ?? "unknown"}` },
        { status: 400 }
      );
    }
    const property = await prisma.property.findUnique({
      where: { id },
      select: {
        id: true,
        property_name: true,
        property_address: true,
        created_at: true,
      },
    });
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
    return NextResponse.json(property);
  } catch (error) {
    console.error("Error fetching property:", error);
    return NextResponse.json({ error: "Failed to fetch property" }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id?: string }> }) {
  try {
    const params = await context.params;
    const id = resolveId(request, params);
    if (!id) {
      return NextResponse.json(
        { error: `Invalid property id: ${params?.id ?? "unknown"}` },
        { status: 400 }
      );
    }
    const body = await request.json();
    const propertyName = String(body.property_name || "").trim();
    const propertyAddress = String(body.property_address || "").trim();
    if (!propertyName || !propertyAddress) {
      return NextResponse.json(
        { error: "Property name and address are required." },
        { status: 400 }
      );
    }

    const property = await prisma.property.update({
      where: { id },
      data: {
        property_name: propertyName,
        property_address: propertyAddress,
      },
      select: {
        id: true,
        property_name: true,
        property_address: true,
        created_at: true,
      },
    });

    return NextResponse.json(property);
  } catch (error) {
    const isUnique =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002";
    if (isUnique) {
      return NextResponse.json(
        { error: "Property name must be unique." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Failed to update property" }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id?: string }> }) {
  try {
    const params = await context.params;
    const id = resolveId(request, params);
    if (!id) {
      return NextResponse.json(
        { error: `Invalid property id: ${params?.id ?? "unknown"}` },
        { status: 400 }
      );
    }
    await prisma.commission.deleteMany({ where: { property_id: id } });
    await prisma.property.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete property failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete property";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

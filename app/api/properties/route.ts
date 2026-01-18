import { NextResponse } from "next/server";
import { prisma } from "../../../lib/db";

function parseNumber(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const sortBy = searchParams.get("sort_by") || "created_at";
    const order = searchParams.get("order") === "asc" ? "asc" : "desc";
    const perPage = [10, 25, 50].includes(parseNumber(searchParams.get("per_page"), 10))
      ? parseNumber(searchParams.get("per_page"), 10)
      : 10;
    const page = Math.max(1, parseNumber(searchParams.get("page"), 1));
    const skip = (page - 1) * perPage;

    const where = search
      ? {
          OR: [
            { property_name: { contains: search } },
            { property_address: { contains: search } },
          ],
        }
      : undefined;

    const orderBy =
      sortBy === "property_name"
        ? { property_name: order }
        : sortBy === "property_address"
          ? { property_address: order }
          : { created_at: order };

    const [total, properties] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        orderBy,
        skip,
        take: perPage,
        select: {
          id: true,
          property_name: true,
          property_address: true,
          created_at: true,
        },
      }),
    ]);

    return NextResponse.json({
      data: properties,
      total,
      page,
      perPage,
    });
  } catch (error) {
    console.error("Fetch properties failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch properties";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const propertyName = String(body.property_name || "").trim();
    const propertyAddress = String(body.property_address || "").trim();

    if (!propertyName || !propertyAddress) {
      return NextResponse.json(
        { error: "Property name and address are required." },
        { status: 400 }
      );
    }

    const property = await prisma.property.create({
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

    return NextResponse.json(property, { status: 201 });
  } catch (error) {
    console.error("Create property failed:", error);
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
    const message = error instanceof Error ? error.message : "Failed to create property";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

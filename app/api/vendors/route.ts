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
            { name: { contains: search } },
            { service: { contains: search } },
            { email: { contains: search } },
            { phone: { contains: search } },
          ],
        }
      : undefined;

    const orderBy =
      sortBy === "name"
        ? { name: order }
        : sortBy === "service"
          ? { service: order }
          : sortBy === "updated_at"
            ? { updated_at: order }
            : { created_at: order };

    const [total, vendors] = await Promise.all([
      prisma.vendor.count({ where }),
      prisma.vendor.findMany({
        where,
        orderBy,
        skip,
        take: perPage,
      }),
    ]);

    return NextResponse.json({ data: vendors, total, page, perPage });
  } catch (error) {
    console.error("Fetch vendors failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch vendors";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const service = String(body.service || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();

    if (!name) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    const vendor = await prisma.vendor.create({
      data: {
        name,
        service: service || null,
        email: email || null,
        phone: phone || null,
      },
    });

    return NextResponse.json(vendor, { status: 201 });
  } catch (error) {
    console.error("Create vendor failed:", error);
    const message = error instanceof Error ? error.message : "Failed to create vendor";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

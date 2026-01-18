import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";

function parseNumber(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const sortBy = searchParams.get("sort_by") || "sort_order";
    const order = searchParams.get("order") === "asc" ? "asc" : "desc";
    const page = Math.max(1, parseNumber(searchParams.get("page"), 1));
    const perPage = Math.max(1, parseNumber(searchParams.get("per_page"), 10));
    const skip = (page - 1) * perPage;

    const where = search ? { title: { contains: search } } : {};

    const orderBy =
      sortBy === "title"
        ? { title: order }
        : sortBy === "created_at"
          ? { created_at: order }
          : sortBy === "updated_at"
            ? { updated_at: order }
            : { sort_order: "asc" };

    const [total, dates] = await Promise.all([
      prisma.dynamicDate.count({ where }),
      prisma.dynamicDate.findMany({
        where,
        orderBy,
        skip,
        take: perPage,
      }),
    ]);

    return NextResponse.json({ data: dates, total, page, perPage });
  } catch (error) {
    console.error("Fetch dates failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch dates";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const title = (body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Date name is required." }, { status: 400 });
    }
    const existing = await prisma.dynamicDate.findFirst({
      where: { title },
    });
    if (existing) {
      return NextResponse.json({ error: "Date name must be unique." }, { status: 400 });
    }
    const date = await prisma.dynamicDate.create({
      data: {
        title,
        show: Boolean(body.show),
        sort_order: Number(body.sort_order) || 0,
      },
    });
    return NextResponse.json(date, { status: 201 });
  } catch (error) {
    console.error("Create date failed:", error);
    const message = error instanceof Error ? error.message : "Failed to create date";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

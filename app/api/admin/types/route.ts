import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";

function parseNumber(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const sortBy = searchParams.get("sort_by") || "created_at";
    const order = searchParams.get("order") === "asc" ? "asc" : "desc";
    const page = Math.max(1, parseNumber(searchParams.get("page"), 1));
    const perPage = Math.max(1, parseNumber(searchParams.get("per_page"), 10));
    const skip = (page - 1) * perPage;

    const where = {
      isDelete: 0,
      ...(search ? { system_lable: { contains: search } } : {}),
    };

    const orderBy =
      sortBy === "system_lable"
        ? { system_lable: order }
        : sortBy === "updated_at"
          ? { updated_at: order }
          : { created_at: order };

    const [total, types] = await Promise.all([
      prisma.type.count({ where }),
      prisma.type.findMany({ where, orderBy, skip, take: perPage }),
    ]);

    return NextResponse.json({ data: types, total, page, perPage });
  } catch (error) {
    console.error("Fetch types failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch types";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const label = (body.system_lable || body.type || "").trim();
    if (!label) {
      return NextResponse.json({ error: "Type name is required." }, { status: 400 });
    }
    const existing = await prisma.type.findFirst({
      where: { system_lable: label, isDelete: 0 },
    });
    if (existing) {
      return NextResponse.json({ error: "Type name must be unique." }, { status: 400 });
    }
    const type = await prisma.type.create({
      data: {
        system_lable: label,
        system_name: slugify(label),
      },
    });
    return NextResponse.json(type, { status: 201 });
  } catch (error) {
    console.error("Create type failed:", error);
    const message = error instanceof Error ? error.message : "Failed to create type";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

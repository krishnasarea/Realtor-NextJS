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

    const where = search
      ? { system_lable: { contains: search } }
      : {};

    const orderBy =
      sortBy === "system_lable"
        ? { system_lable: order }
        : sortBy === "created_at"
          ? { created_at: order }
          : sortBy === "updated_at"
            ? { updated_at: order }
            : { sort_order: "asc" };

    const [total, roles] = await Promise.all([
      prisma.role.count({ where }),
      prisma.role.findMany({
        where,
        orderBy,
        skip,
        take: perPage,
      }),
    ]);

    return NextResponse.json({ data: roles, total, page, perPage });
  } catch (error) {
    console.error("Fetch roles failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch roles";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const label = (body.system_lable || body.system_label || "").trim();
    if (!label) {
      return NextResponse.json({ error: "Role name is required." }, { status: 400 });
    }
    const existing = await prisma.role.findFirst({
      where: { system_lable: label },
    });
    if (existing) {
      return NextResponse.json({ error: "Role name must be unique." }, { status: 400 });
    }
    const role = await prisma.role.create({
      data: {
        system_lable: label,
        sort_order: Number(body.sort_order) || 0,
      },
    });
    return NextResponse.json(role, { status: 201 });
  } catch (error) {
    console.error("Create role failed:", error);
    const message = error instanceof Error ? error.message : "Failed to create role";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

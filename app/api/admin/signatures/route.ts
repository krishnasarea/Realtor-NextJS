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
    const sortBy = searchParams.get("sort_by") || "created_at";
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
          : { updated_at: order };

    const [total, signatures] = await Promise.all([
      prisma.signature.count({ where }),
      prisma.signature.findMany({ where, orderBy, skip, take: perPage }),
    ]);

    return NextResponse.json({ data: signatures, total, page, perPage });
  } catch (error) {
    console.error("Fetch signatures failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch signatures";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const title = (body.title || "").trim();
    const content = body.content || "";
    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required." }, { status: 400 });
    }
    const signature = await prisma.signature.create({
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
    return NextResponse.json(signature, { status: 201 });
  } catch (error) {
    console.error("Create signature failed:", error);
    const message = error instanceof Error ? error.message : "Failed to create signature";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

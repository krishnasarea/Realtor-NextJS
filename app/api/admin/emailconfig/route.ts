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

    const where = search
      ? {
          OR: [
            { smtp_server: { contains: search } },
            { username: { contains: search } },
            { encryption: { contains: search } },
          ],
        }
      : {};
    const orderBy =
      sortBy === "smtp_server"
        ? { smtp_server: order }
        : sortBy === "username"
          ? { username: order }
          : sortBy === "encryption"
            ? { encryption: order }
            : sortBy === "updated_at"
              ? { updated_at: order }
              : { created_at: order };

    const [total, configs] = await Promise.all([
      prisma.emailConfig.count({ where }),
      prisma.emailConfig.findMany({
        where,
        orderBy,
        skip,
        take: perPage,
      }),
    ]);

    return NextResponse.json({ data: configs, total, page, perPage });
  } catch (error) {
    console.error("Fetch email config failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch email config";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const smtp = (body.smtp_server || "").trim();
    const username = (body.username || "").trim();
    const encryption = (body.encryption || "").trim();
    if (!smtp || !username || !encryption || !body.port || !body.password) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }
    const config = await prisma.emailConfig.create({
      data: {
        smtp_server: smtp,
        port: Number(body.port),
        username,
        password: String(body.password),
        encryption,
        is_active: Boolean(body.is_active),
      },
    });
    return NextResponse.json(config, { status: 201 });
  } catch (error) {
    console.error("Create email config failed:", error);
    const message = error instanceof Error ? error.message : "Failed to create email config";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

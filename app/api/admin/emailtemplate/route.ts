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
      ? {
          OR: [{ title: { contains: search } }, { email_subject: { contains: search } }],
        }
      : {};
    const orderBy =
      sortBy === "title"
        ? { title: order }
        : sortBy === "email_subject"
          ? { email_subject: order }
          : sortBy === "created_at"
            ? { created_at: order }
            : sortBy === "updated_at"
              ? { updated_at: order }
              : { sort_order: "asc" };

    const [total, templates] = await Promise.all([
      prisma.emailTemplate.count({ where }),
      prisma.emailTemplate.findMany({
        where,
        orderBy,
        skip,
        take: perPage,
      }),
    ]);

    return NextResponse.json({ data: templates, total, page, perPage });
  } catch (error) {
    console.error("Fetch email templates failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch email templates";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const title = (body.title || "").trim();
    const subject = (body.email_subject || "").trim();
    const emailBody = body.email_body || "";
    if (!title || !subject || !emailBody) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }
    const template = await prisma.emailTemplate.create({
      data: {
        title,
        email_subject: subject,
        email_body: emailBody,
        is_bcc: Boolean(body.is_bcc),
        is_auto: Boolean(body.is_auto),
        sort_order: Number(body.sort_order) || 0,
      },
    });
    return NextResponse.json(template, { status: 201 });
  } catch (error) {
    console.error("Create email template failed:", error);
    const message = error instanceof Error ? error.message : "Failed to create email template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

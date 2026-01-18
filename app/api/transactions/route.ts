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

    const where = search ? { type: { contains: search } } : undefined;

    const orderBy =
      sortBy === "type"
        ? { type: order }
        : sortBy === "amount"
          ? { amount: order }
          : sortBy === "updated_at"
            ? { updated_at: order }
            : { created_at: order };

    const [total, transactions] = await Promise.all([
      prisma.transaction.count({ where }),
      prisma.transaction.findMany({
        where,
        orderBy,
        skip,
        take: perPage,
      }),
    ]);

    return NextResponse.json({ data: transactions, total, page, perPage });
  } catch (error) {
    console.error("Fetch transactions failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch transactions";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const type = String(body.type || "").trim();
    const amount = Number(body.amount);

    if (!type || !Number.isFinite(amount)) {
      return NextResponse.json({ error: "Type and amount are required." }, { status: 400 });
    }

    const transaction = await prisma.transaction.create({
      data: { type, amount },
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error("Create transaction failed:", error);
    const message = error instanceof Error ? error.message : "Failed to create transaction";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

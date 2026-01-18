import { NextResponse } from "next/server";
import { prisma } from "../../../lib/db";

function parseNumber(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseNullableNumber(value: unknown) {
  if (value === null || value === undefined) return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return null;
  const cleaned = value.replace(/,/g, "").trim();
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const year = parseNumber(searchParams.get("year"), new Date().getFullYear());
    const search = (searchParams.get("search") || "").trim();
    const sort = searchParams.get("sort") || "num";
    const direction = searchParams.get("direction") === "asc" ? "asc" : "desc";
    const page = Math.max(1, parseNumber(searchParams.get("page"), 1));
    const perPage = Math.max(1, parseNumber(searchParams.get("per_page"), 10));
    const skip = (page - 1) * perPage;

    const where = {
      year,
      ...(search
        ? {
            OR: [
              { checklist: { checklist_name: { contains: search } } },
              { property: { contains: search } },
              { propertyRef: { property_name: { contains: search } } },
              { propertyRef: { property_address: { contains: search } } },
            ],
          }
        : {}),
    } as const;

    const orderBy =
      sort === "ref"
        ? { referral_bonus: direction }
        : sort === "settle"
          ? { is_settled: direction }
          : { id: direction };

    const [total, commissions] = await Promise.all([
      prisma.commission.count({ where }),
      prisma.commission.findMany({
        where,
        orderBy,
        skip,
        take: perPage,
        include: {
          checklist: true,
          propertyRef: true,
        },
      }),
    ]);

    const yearTotals = await prisma.commission.aggregate({
      where: { year },
      _sum: {
        final_agent_commission: true,
        total_gifts2buyer: true,
      },
    });

    const overallTotals = await prisma.commission.aggregate({
      _sum: {
        final_agent_commission: true,
        total_gifts2buyer: true,
      },
    });

    const years = await prisma.commission.findMany({
      select: { year: true },
      distinct: ["year"],
      orderBy: { year: "desc" },
    });

    return NextResponse.json({
      data: commissions,
      total,
      page,
      perPage,
      years: years.map((item) => item.year),
      yearTotals: {
        commission: yearTotals._sum.final_agent_commission || 0,
        gifts: yearTotals._sum.total_gifts2buyer || 0,
      },
      overallTotals: {
        commission: overallTotals._sum.final_agent_commission || 0,
        gifts: overallTotals._sum.total_gifts2buyer || 0,
      },
    });
  } catch (error) {
    console.error("Fetch commissions failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch commissions";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const commission = await prisma.commission.create({
      data: {
        year: Number(body.year) || new Date().getFullYear(),
        checklist_id: body.checklist_id ? Number(body.checklist_id) : null,
        property_id: body.property_id ? Number(body.property_id) : null,
        property: body.property || null,
        type: body.type || null,
        commissionable_price: parseNullableNumber(body.commissionable_price),
        percentage: parseNullableNumber(body.percentage),
        commission_amount: parseNullableNumber(body.commission_amount),
        commission_received: parseNullableNumber(body.commission_received),
        flat_fees_percent: parseNullableNumber(body.flat_fees_percent),
        flat_fees_amount: parseNullableNumber(body.flat_fees_amount),
        flat_fees_received: parseNullableNumber(body.flat_fees_received),
        to_client_percent: parseNullableNumber(body.to_client_percent),
        to_client_amount: parseNullableNumber(body.to_client_amount),
        total_gifts2buyer: parseNullableNumber(body.total_gifts2buyer),
        referral_bonus: parseNullableNumber(body.referral_bonus),
        to_agent_percent: parseNullableNumber(body.to_agent_percent),
        to_agent_amount: parseNullableNumber(body.to_agent_amount),
        balance_to_client: parseNullableNumber(body.balance_to_client),
        loan_officer: body.loan_officer || null,
        loan_amount_percent: parseNullableNumber(body.loan_amount_percent),
        loan_amount_value: parseNullableNumber(body.loan_amount_value),
        final_agent_commission: parseNullableNumber(body.final_agent_commission),
        google_review_client: Boolean(body.google_review_client),
        google_review_spouse: Boolean(body.google_review_spouse),
        zillow_review_client: Boolean(body.zillow_review_client),
        zillow_review_spouse: Boolean(body.zillow_review_spouse),
      },
    });

    if (Array.isArray(body.expenses) && body.expenses.length > 0) {
      await prisma.commissionExpense.createMany({
        data: body.expenses.map((expense: any) => ({
          commission_id: commission.id,
          taxable: Boolean(expense.taxable),
          expense_date: expense.expense_date ? new Date(expense.expense_date) : null,
          description: expense.description || null,
          amount: parseNullableNumber(expense.amount),
          paid_thru: expense.paid_thru || null,
          used_at: expense.used_at || null,
        })),
      });
    }

    return NextResponse.json(commission, { status: 201 });
  } catch (error) {
    console.error("Create commission failed:", error);
    const message = error instanceof Error ? error.message : "Failed to create commission";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

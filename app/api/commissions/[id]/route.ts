import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";

function parseId(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  const id = Number(raw);
  return Number.isFinite(id) ? id : null;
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

function resolveId(request: Request) {
  try {
    const pathname = new URL(request.url).pathname;
    const parts = pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    return parseId(last);
  } catch {
    return null;
  }
}

export async function GET(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid commission id" }, { status: 400 });
    }

    const commission = await prisma.commission.findUnique({
      where: { id },
      include: {
        expenses: true,
      },
    });

    if (!commission) {
      return NextResponse.json({ error: "Commission not found" }, { status: 404 });
    }

    return NextResponse.json(commission);
  } catch (error) {
    console.error("Fetch commission failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch commission";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid commission id" }, { status: 400 });
    }

    const body = await request.json();
    const updateData = {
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
    };

    const commission = await prisma.commission.update({
      where: { id },
      data: updateData,
    });

    if (Array.isArray(body.expenses)) {
      await prisma.commissionExpense.deleteMany({ where: { commission_id: id } });
      await prisma.commissionExpense.createMany({
        data: body.expenses.map((expense: any) => ({
          commission_id: id,
          taxable: Boolean(expense.taxable),
          expense_date: expense.expense_date ? new Date(expense.expense_date) : null,
          description: expense.description || null,
          amount: parseNullableNumber(expense.amount),
          paid_thru: expense.paid_thru || null,
          used_at: expense.used_at || null,
        })),
      });
    }

    return NextResponse.json(commission);
  } catch (error) {
    console.error("Update commission failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update commission";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid commission id" }, { status: 400 });
    }

    await prisma.commissionExpense.deleteMany({ where: { commission_id: id } });
    await prisma.commission.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete commission failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete commission";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

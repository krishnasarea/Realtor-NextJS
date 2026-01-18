import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";

function parseId(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  const id = Number(raw);
  return Number.isFinite(id) ? id : null;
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
      return NextResponse.json({ error: "Invalid transaction id" }, { status: 400 });
    }
    const transaction = await prisma.transaction.findUnique({ where: { id } });
    if (!transaction) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }
    return NextResponse.json(transaction);
  } catch (error) {
    console.error("Fetch transaction failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch transaction";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid transaction id" }, { status: 400 });
    }
    const body = await request.json();
    const type = String(body.type || "").trim();
    const amount = Number(body.amount);

    if (!type || !Number.isFinite(amount)) {
      return NextResponse.json({ error: "Type and amount are required." }, { status: 400 });
    }

    const transaction = await prisma.transaction.update({
      where: { id },
      data: { type, amount },
    });

    return NextResponse.json(transaction);
  } catch (error) {
    console.error("Update transaction failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update transaction";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid transaction id" }, { status: 400 });
    }
    await prisma.transaction.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete transaction failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete transaction";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

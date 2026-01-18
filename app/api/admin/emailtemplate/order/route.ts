import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const order = Array.isArray(body.order) ? body.order : [];
    if (!order.length) {
      return NextResponse.json({ error: "Order list is required." }, { status: 400 });
    }
    await prisma.$transaction(
      order.map((id: number, index: number) =>
        prisma.emailTemplate.update({
          where: { id },
          data: { sort_order: index + 1 },
        })
      )
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update email template order failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update email template order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

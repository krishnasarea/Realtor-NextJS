import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const templateId = Number(body.template_id);
    const order = Array.isArray(body.order) ? body.order : [];
    if (!templateId || !order.length) {
      return NextResponse.json({ error: "Template and order list are required." }, { status: 400 });
    }
    await prisma.$transaction(
      order.map((id: number, index: number) =>
        prisma.taskTemplateItem.update({
          where: { id },
          data: { sort_order: index + 1 },
        })
      )
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update template order failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update template order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

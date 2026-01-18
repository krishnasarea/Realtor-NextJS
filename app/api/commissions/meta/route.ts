import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";

export async function GET() {
  try {
    const [years, checklists, properties, types] = await Promise.all([
      prisma.commission.findMany({
        select: { year: true },
        distinct: ["year"],
        orderBy: { year: "desc" },
      }),
      prisma.checklist.findMany({ orderBy: { checklist_name: "asc" } }),
      prisma.property.findMany({ orderBy: { property_name: "asc" } }),
      prisma.type.findMany({ orderBy: { system_lable: "asc" } }),
    ]);

    return NextResponse.json({
      years: years.map((item) => item.year),
      checklists,
      properties,
      types,
    });
  } catch (error) {
    console.error("Fetch commission meta failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch metadata";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

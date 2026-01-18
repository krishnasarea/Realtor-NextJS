import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/db";

export async function GET() {
  try {
    const [roles, dates, emailTemplates] = await Promise.all([
      prisma.role.findMany({ orderBy: { sort_order: "asc" } }),
      prisma.dynamicDate.findMany({ orderBy: { sort_order: "asc" } }),
      prisma.emailTemplate.findMany({ orderBy: { sort_order: "asc" } }),
    ]);
    return NextResponse.json({ roles, dates, emailTemplates });
  } catch (error) {
    console.error("Fetch template meta failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch template meta";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

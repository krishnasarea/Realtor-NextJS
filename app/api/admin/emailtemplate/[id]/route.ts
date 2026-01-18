import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/db";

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
      return NextResponse.json({ error: "Invalid template id" }, { status: 400 });
    }
    const template = await prisma.emailTemplate.findUnique({ where: { id } });
    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }
    return NextResponse.json(template);
  } catch (error) {
    console.error("Fetch email template failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch email template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid template id" }, { status: 400 });
    }
    const body = await request.json();
    const title = (body.title || "").trim();
    const subject = (body.email_subject || "").trim();
    const emailBody = body.email_body || "";
    if (!title || !subject || !emailBody) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }
    const template = await prisma.emailTemplate.update({
      where: { id },
      data: {
        title,
        email_subject: subject,
        email_body: emailBody,
        is_bcc: Boolean(body.is_bcc),
        is_auto: Boolean(body.is_auto),
      },
    });
    return NextResponse.json(template);
  } catch (error) {
    console.error("Update email template failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update email template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid template id" }, { status: 400 });
    }
    await prisma.emailTemplate.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete email template failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete email template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

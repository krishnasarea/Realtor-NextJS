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
      return NextResponse.json({ error: "Invalid config id" }, { status: 400 });
    }
    const config = await prisma.emailConfig.findUnique({ where: { id } });
    if (!config) {
      return NextResponse.json({ error: "Config not found" }, { status: 404 });
    }
    return NextResponse.json(config);
  } catch (error) {
    console.error("Fetch email config failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch email config";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid config id" }, { status: 400 });
    }
    const body = await request.json();
    const smtp = (body.smtp_server || "").trim();
    const username = (body.username || "").trim();
    const encryption = (body.encryption || "").trim();
    if (!smtp || !username || !encryption || !body.port || !body.password) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }
    const config = await prisma.emailConfig.update({
      where: { id },
      data: {
        smtp_server: smtp,
        port: Number(body.port),
        username,
        password: String(body.password),
        encryption,
        is_active: Boolean(body.is_active),
      },
    });
    return NextResponse.json(config);
  } catch (error) {
    console.error("Update email config failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update email config";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid config id" }, { status: 400 });
    }
    await prisma.emailConfig.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete email config failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete email config";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

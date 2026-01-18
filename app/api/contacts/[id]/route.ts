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
      return NextResponse.json({ error: "Invalid contact id" }, { status: 400 });
    }
    const contact = await prisma.contact.findUnique({
      where: { id },
      include: { more_detail: true },
    });
    if (!contact) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }
    return NextResponse.json(contact);
  } catch (error) {
    console.error("Fetch contact failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch contact";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid contact id" }, { status: 400 });
    }
    const body = await request.json();
    const role = String(body.role || "").trim();
    const firstName = String(body.first_name || "").trim();
    const lastName = String(body.last_name || "").trim();
    const email = String(body.email || "").trim();
    const mobile = String(body.mobile || "").trim();

    if (!role || !firstName || !lastName || !email) {
      return NextResponse.json(
        { error: "Role, First Name, Last Name, and Email are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.contact.findFirst({
      where: { email, id: { not: id } },
    });
    if (existing) {
      return NextResponse.json({ error: "Email has already been taken." }, { status: 409 });
    }

    const contact = await prisma.contact.update({
      where: { id },
      data: {
        role,
        relation: String(body.relation || "").trim() || null,
        refered_by: String(body.refered_by || "").trim() || null,
        source: String(body.source || "").trim() || null,
        first_name: firstName,
        middel_name: String(body.middel_name || "").trim() || null,
        last_name: lastName,
        email,
        mobile: mobile || null,
        company: String(body.company || "").trim() || null,
        title: String(body.title || "").trim() || null,
        website: String(body.website || "").trim() || null,
        home: String(body.home || "").trim() || null,
        office: String(body.office || "").trim() || null,
        fax: String(body.fax || "").trim() || null,
        boa: String(body.boa || "").trim() || null,
        dob: body.dob ? new Date(body.dob) : null,
        anniversary: body.anniversary ? new Date(body.anniversary) : null,
        custom: String(body.custom || "").trim() || null,
        rel_first_name: String(body.rel_first_name || "").trim() || null,
        rel_middel_name: String(body.rel_middel_name || "").trim() || null,
        rel_last_name: String(body.rel_last_name || "").trim() || null,
        rel_email: String(body.rel_email || "").trim() || null,
        rel_mobile: String(body.rel_mobile || "").trim() || null,
        custom_one: String(body.custom_one || "").trim() || null,
        custom_two: String(body.custom_two || "").trim() || null,
        address: String(body.address || "").trim() || null,
      },
    });

    await prisma.contactMoreDetail.upsert({
      where: { contact_id: id },
      update: {
        price_range: String(body.price_range || "").trim() || null,
        type: String(body.type || "").trim() || null,
        beds: String(body.beds || "").trim() || null,
        baths: String(body.baths || "").trim() || null,
        age: String(body.age || "").trim() || null,
        urgency: String(body.urgency || "").trim() || null,
        notes: String(body.note || "").trim() || null,
        east: Boolean(body.east),
        west: Boolean(body.west),
        north: Boolean(body.north),
        south: Boolean(body.south),
      },
      create: {
        contact_id: id,
        price_range: String(body.price_range || "").trim() || null,
        type: String(body.type || "").trim() || null,
        beds: String(body.beds || "").trim() || null,
        baths: String(body.baths || "").trim() || null,
        age: String(body.age || "").trim() || null,
        urgency: String(body.urgency || "").trim() || null,
        notes: String(body.note || "").trim() || null,
        east: Boolean(body.east),
        west: Boolean(body.west),
        north: Boolean(body.north),
        south: Boolean(body.south),
      },
    });

    return NextResponse.json(contact);
  } catch (error) {
    console.error("Update contact failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update contact";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid contact id" }, { status: 400 });
    }
    await prisma.contact.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete contact failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete contact";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

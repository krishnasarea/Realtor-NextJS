import { NextResponse } from "next/server";
import { prisma } from "../../../lib/db";

function parseNumber(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const sortBy = searchParams.get("sort_by") || "created_at";
    const order = searchParams.get("order") === "asc" ? "asc" : "desc";
    const perPage = [10, 25, 50].includes(parseNumber(searchParams.get("per_page"), 10))
      ? parseNumber(searchParams.get("per_page"), 10)
      : 10;
    const page = Math.max(1, parseNumber(searchParams.get("page"), 1));
    const skip = (page - 1) * perPage;

    const where = search
      ? {
          OR: [
            { first_name: { contains: search } },
            { last_name: { contains: search } },
            { email: { contains: search } },
            { mobile: { contains: search } },
            { company: { contains: search } },
            { role: { contains: search } },
          ],
        }
      : undefined;

    const orderBy =
      sortBy === "name"
        ? { first_name: order }
        : sortBy === "email"
          ? { email: order }
        : sortBy === "updated_at"
          ? { updated_at: order }
            : { created_at: order };

    const [total, contacts] = await Promise.all([
      prisma.contact.count({ where }),
      prisma.contact.findMany({
        where,
        orderBy,
        skip,
        take: perPage,
      }),
    ]);

    return NextResponse.json({ data: contacts, total, page, perPage });
  } catch (error) {
    console.error("Fetch contacts failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch contacts";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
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

    const existing = await prisma.contact.findFirst({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email has already been taken." }, { status: 409 });
    }

    const contact = await prisma.contact.create({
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

    await prisma.contactMoreDetail.create({
      data: {
        contact_id: contact.id,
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

    return NextResponse.json(contact, { status: 201 });
  } catch (error) {
    console.error("Create contact failed:", error);
    const message = error instanceof Error ? error.message : "Failed to create contact";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

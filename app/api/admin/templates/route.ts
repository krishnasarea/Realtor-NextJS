import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";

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
    const page = Math.max(1, parseNumber(searchParams.get("page"), 1));
    const perPage = Math.max(1, parseNumber(searchParams.get("per_page"), 10));
    const skip = (page - 1) * perPage;

    const where = search ? { template_name: { contains: search } } : {};
    const orderBy =
      sortBy === "template_name"
        ? { template_name: order }
        : sortBy === "updated_at"
          ? { updated_at: order }
          : { created_at: order };

    const [total, templates] = await Promise.all([
      prisma.taskTemplate.count({ where }),
      prisma.taskTemplate.findMany({
        where,
        orderBy,
        skip,
        take: perPage,
      }),
    ]);

    return NextResponse.json({ data: templates, total, page, perPage });
  } catch (error) {
    console.error("Fetch templates failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch templates";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = (body.template_name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Task name is required." }, { status: 400 });
    }

    const template = await prisma.taskTemplate.create({
      data: { template_name: name },
    });

    if (Array.isArray(body.tasks)) {
      await prisma.taskTemplateItem.createMany({
        data: body.tasks.map((task: any, index: number) => ({
          template_id: template.id,
          task_name: (task.task_name || "").trim(),
          mail_template_id: task.mail_template_id ? Number(task.mail_template_id) : null,
          assign_to_role_id: task.assign_to_role_id ? Number(task.assign_to_role_id) : null,
          due_date_id: task.due_date_id ? Number(task.due_date_id) : null,
          sort_order: index + 1,
        })),
      });
    }

    return NextResponse.json(template, { status: 201 });
  } catch (error) {
    console.error("Create template failed:", error);
    const message = error instanceof Error ? error.message : "Failed to create template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

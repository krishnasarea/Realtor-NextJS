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
    const template = await prisma.taskTemplate.findUnique({
      where: { id },
      include: {
        tasks: {
          orderBy: { sort_order: "asc" },
          include: {
            mailTemplate: true,
            role: true,
            dueDate: true,
          },
        },
      },
    });
    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }
    return NextResponse.json(template);
  } catch (error) {
    console.error("Fetch template failed:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch template";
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
    const name = (body.template_name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Task name is required." }, { status: 400 });
    }

    const template = await prisma.taskTemplate.update({
      where: { id },
      data: { template_name: name },
    });

    if (Array.isArray(body.tasks)) {
      await prisma.taskTemplateItem.deleteMany({ where: { template_id: id } });
      await prisma.taskTemplateItem.createMany({
        data: body.tasks.map((task: any, index: number) => ({
          template_id: id,
          task_name: (task.task_name || "").trim(),
          mail_template_id: task.mail_template_id ? Number(task.mail_template_id) : null,
          assign_to_role_id: task.assign_to_role_id ? Number(task.assign_to_role_id) : null,
          due_date_id: task.due_date_id ? Number(task.due_date_id) : null,
          sort_order: index + 1,
        })),
      });
    }

    return NextResponse.json(template);
  } catch (error) {
    console.error("Update template failed:", error);
    const message = error instanceof Error ? error.message : "Failed to update template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: { id?: string } }) {
  try {
    const id = resolveId(request);
    if (!id) {
      return NextResponse.json({ error: "Invalid template id" }, { status: 400 });
    }
    await prisma.taskTemplate.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete template failed:", error);
    const message = error instanceof Error ? error.message : "Failed to delete template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import TemplateForm from "../templateForm";
import { prisma } from "../../../../lib/db";

export default async function TemplateDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const templateId = Number(id);

  const [template, roles, dates, emailTemplates] = await Promise.all([
    Number.isFinite(templateId)
      ? prisma.taskTemplate.findUnique({
          where: { id: templateId },
          include: {
            tasks: { orderBy: { sort_order: "asc" } },
          },
        })
      : Promise.resolve(null),
    prisma.role.findMany({ orderBy: { sort_order: "asc" } }),
    prisma.dynamicDate.findMany({ orderBy: { sort_order: "asc" } }),
    prisma.emailTemplate.findMany({ orderBy: { sort_order: "asc" } }),
  ]);

  const initialTasks =
    template?.tasks?.map((task) => ({
      id: task.id,
      task_name: task.task_name ?? "",
      mail_template_id: task.mail_template_id ? String(task.mail_template_id) : "",
      assign_to_role_id: task.assign_to_role_id ? String(task.assign_to_role_id) : "",
      due_date_id: task.due_date_id ? String(task.due_date_id) : "",
    })) ?? [];

  return (
    <TemplateForm
      id={id}
      initialTemplateName={template?.template_name ?? null}
      initialTasks={initialTasks}
      initialRoles={roles}
      initialDates={dates}
      initialEmailTemplates={emailTemplates}
      viewMode={viewMode}
    />
  );
}

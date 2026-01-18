import EmailTemplateForm from "../emailTemplateForm";
import { prisma } from "../../../../lib/db";

export default async function EmailTemplateDetailPage({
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
  const template = Number.isFinite(templateId)
    ? await prisma.emailTemplate.findUnique({ where: { id: templateId } })
    : null;

  return (
    <EmailTemplateForm
      id={id}
      initialTitle={template?.title ?? null}
      initialSubject={template?.email_subject ?? null}
      initialBody={template?.email_body ?? null}
      initialIsAuto={template?.is_auto ?? null}
      initialIsBcc={template?.is_bcc ?? null}
      viewMode={viewMode}
    />
  );
}

import EmailConfigForm from "../emailConfigForm";
import { prisma } from "../../../../lib/db";

export default async function EmailConfigDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const configId = Number(id);
  const config = Number.isFinite(configId)
    ? await prisma.emailConfig.findUnique({ where: { id: configId } })
    : null;

  return (
    <EmailConfigForm
      id={id}
      initialSmtpServer={config?.smtp_server ?? null}
      initialPort={config?.port ?? null}
      initialUsername={config?.username ?? null}
      initialPassword={config?.password ?? null}
      initialEncryption={config?.encryption ?? null}
      initialIsActive={config?.is_active ?? null}
      viewMode={viewMode}
    />
  );
}

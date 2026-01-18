import StatusForm from "../statusForm";
import { prisma } from "../../../../lib/db";

export default async function StatusEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const statusId = Number(id);
  const status = Number.isFinite(statusId)
    ? await prisma.status.findUnique({ where: { id: statusId } })
    : null;
  return <StatusForm id={id} initialLabel={status?.system_lable ?? null} viewMode={viewMode} />;
}

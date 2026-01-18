import TypeForm from "../typeForm";
import { prisma } from "../../../../lib/db";

export default async function TypeEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const typeId = Number(id);
  const type = Number.isFinite(typeId)
    ? await prisma.type.findUnique({ where: { id: typeId } })
    : null;
  return <TypeForm id={id} initialLabel={type?.system_lable ?? null} viewMode={viewMode} />;
}

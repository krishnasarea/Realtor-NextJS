import DateForm from "../dateForm";
import { prisma } from "../../../../lib/db";

export default async function DateEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const dateId = Number(id);
  const date = Number.isFinite(dateId)
    ? await prisma.dynamicDate.findUnique({ where: { id: dateId } })
    : null;
  return <DateForm id={id} initialTitle={date?.title ?? null} initialShow={date?.show ?? null} viewMode={viewMode} />;
}

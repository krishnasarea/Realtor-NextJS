import ToolDetailClient from "./ToolDetailClient";
import { prisma } from "../../../lib/db";

export default async function ToolDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const toolId = Number(id);
  const tool = Number.isFinite(toolId)
    ? await prisma.tool.findUnique({ where: { id: toolId } })
    : null;
  return <ToolDetailClient tool={tool} viewMode={viewMode} />;
}

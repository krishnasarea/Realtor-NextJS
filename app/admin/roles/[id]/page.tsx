import RoleForm from "../roleForm";
import { prisma } from "../../../../lib/db";

export default async function RoleEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const roleId = Number(id);
  const role = Number.isFinite(roleId)
    ? await prisma.role.findUnique({ where: { id: roleId } })
    : null;

  return <RoleForm id={id} initialLabel={role?.system_lable ?? null} viewMode={viewMode} />;
}

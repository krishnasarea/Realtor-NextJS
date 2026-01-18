import VendorDetailClient from "./VendorDetailClient";
import { prisma } from "../../../lib/db";

export default async function VendorDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const vendorId = Number(id);
  const vendor = Number.isFinite(vendorId)
    ? await prisma.vendor.findUnique({ where: { id: vendorId } })
    : null;
  return <VendorDetailClient vendor={vendor} viewMode={viewMode} />;
}

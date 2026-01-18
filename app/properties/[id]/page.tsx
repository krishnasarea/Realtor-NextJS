import PropertyDetailClient from "./PropertyDetailClient";
import { prisma } from "../../../lib/db";

export default async function PropertyDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const propertyId = Number(id);
  const property = Number.isFinite(propertyId)
    ? await prisma.property.findUnique({
        where: { id: propertyId },
        select: {
          id: true,
          property_name: true,
          property_address: true,
        },
      })
    : null;

  return <PropertyDetailClient property={property} viewMode={viewMode} />;
}

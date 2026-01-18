import ContactDetailClient from "./ContactDetailClient";
import { prisma } from "../../../lib/db";

export default async function ContactDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const contactId = Number(id);
  const contact = Number.isFinite(contactId)
    ? await prisma.contact.findUnique({
        where: { id: contactId },
        include: { more_detail: true },
      })
    : null;
  const roles = await prisma.role.findMany({ orderBy: { sort_order: "asc" } });

  return <ContactDetailClient contact={contact} roles={roles} viewMode={viewMode} />;
}

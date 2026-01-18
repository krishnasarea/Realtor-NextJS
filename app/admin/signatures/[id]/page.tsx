import SignatureForm from "../signatureForm";
import { prisma } from "../../../../lib/db";

export default async function SignatureDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const signatureId = Number(id);
  const signature = Number.isFinite(signatureId)
    ? await prisma.signature.findUnique({ where: { id: signatureId } })
    : null;

  return (
    <SignatureForm
      id={id}
      initialTitle={signature?.title ?? null}
      initialContent={signature?.content ?? null}
      initialIsDefault={signature?.is_default ?? null}
      viewMode={viewMode}
    />
  );
}

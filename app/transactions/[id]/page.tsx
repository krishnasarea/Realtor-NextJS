import TransactionDetailClient from "./TransactionDetailClient";
import { prisma } from "../../../lib/db";

export default async function TransactionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const viewMode = query?.viewMode === "true";
  const transactionId = Number(id);
  const transaction = Number.isFinite(transactionId)
    ? await prisma.transaction.findUnique({ where: { id: transactionId } })
    : null;
  return <TransactionDetailClient transaction={transaction} viewMode={viewMode} />;
}

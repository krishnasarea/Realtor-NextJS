import CommissionEditor from "../CommissionEditor";

export default async function CommissionEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CommissionEditor id={id} />;
}

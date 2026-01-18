"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import BladewindInput from "../../../components/BladewindInput";

type TransactionDetail = {
  id: number;
  type: string;
  amount: number;
};

type TransactionDetailClientProps = {
  transaction: TransactionDetail | null;
  viewMode: boolean;
};

export default function TransactionDetailClient({ transaction, viewMode }: TransactionDetailClientProps) {
  const router = useRouter();

  if (!transaction) {
    return (
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">Transaction Not Found</h4>
              <Link href="/transactions" className="cancelButton">
                Back to Transactions
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">
                {viewMode ? "View Transaction" : "Update Transaction"}
              </h4>
              <form
                key={transaction.id}
                className="form-horizontal"
                action="#"
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  const data = new FormData(form);
                  const type = String(data.get("type") || "").trim();
                  const amount = Number(data.get("amount"));
                  if (!type || !Number.isFinite(amount)) return;
                  fetch(`/api/transactions/${transaction.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ type, amount }),
                  })
                    .then((res) => {
                      if (!res.ok) throw new Error("Failed");
                      router.push("/transactions");
                    })
                    .catch(() => undefined);
                }}
              >
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput
                      id="type"
                      name="type"
                      label="Type"
                      value={transaction.type}
                      required
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="amount">
                      Amount
                    </label>
                    <input
                      id="amount"
                      name="amount"
                      type="number"
                      step="0.01"
                      className="form-control"
                      defaultValue={transaction.amount}
                      required
                      disabled={viewMode}
                    />
                  </div>
                </div>
                <div className="d-flex justify-content-end align-items-center gap-3">
                  {!viewMode && (
                    <button type="submit" className="customButton">
                      Submit
                    </button>
                  )}
                  <Link href="/transactions" className="cancelButton">
                    Cancel
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

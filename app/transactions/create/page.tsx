"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BladewindInput from "../../../components/BladewindInput";

export default function TransactionCreatePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  return (
    <>
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">Create Transaction</h4>
              <form
                className="form-horizontal"
                action="#"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (submitting) return;
                  setError("");
                  const form = event.currentTarget;
                  const data = new FormData(form);
                  const type = String(data.get("type") || "").trim();
                  const amount = Number(data.get("amount"));
                  if (!type || !Number.isFinite(amount)) {
                    setError("Type and amount are required.");
                    return;
                  }
                  setSubmitting(true);
                  fetch("/api/transactions", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ type, amount }),
                  })
                    .then(async (res) => {
                      if (!res.ok) {
                        const payload = await res.json().catch(() => ({}));
                        const message = payload?.error || `Failed to save (status ${res.status}).`;
                        throw new Error(message);
                      }
                      router.push("/transactions");
                    })
                    .catch((err) => {
                      setError(err instanceof Error ? err.message : "Failed to save.");
                    })
                    .finally(() => {
                      setSubmitting(false);
                    });
                }}
              >
                {error && <div className="alert alert-danger">{error}</div>}
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput id="type" name="type" label="Type" required />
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
                      required
                    />
                  </div>
                </div>
                <div className="d-flex justify-content-end align-items-center gap-3">
                  <button type="submit" className="customButton" disabled={submitting}>
                    {submitting ? "Saving..." : "Submit"}
                  </button>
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

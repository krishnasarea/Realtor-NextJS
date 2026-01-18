"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BladewindInput from "../../../components/BladewindInput";

export default function VendorCreatePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  return (
    <>
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">Create Vendor</h4>
              <form
                className="form-horizontal"
                action="#"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (submitting) return;
                  setError("");
                  const form = event.currentTarget;
                  const data = new FormData(form);
                  const name = String(data.get("name") || "").trim();
                  const service = String(data.get("service") || "").trim();
                  const email = String(data.get("email") || "").trim();
                  const phone = String(data.get("phone") || "").trim();
                  if (!name) {
                    setError("Vendor name is required.");
                    return;
                  }
                  setSubmitting(true);
                  fetch("/api/vendors", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, service, email, phone }),
                  })
                    .then(async (res) => {
                      if (!res.ok) {
                        const payload = await res.json().catch(() => ({}));
                        const message = payload?.error || `Failed to save (status ${res.status}).`;
                        throw new Error(message);
                      }
                      router.push("/vendors");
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
                    <BladewindInput id="name" name="name" label="Vendor Name" required />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput id="service" name="service" label="Service" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput id="email" name="email" label="Email" />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput id="phone" name="phone" label="Phone" />
                  </div>
                </div>
                <div className="d-flex justify-content-end align-items-center gap-3">
                  <button type="submit" className="customButton" disabled={submitting}>
                    {submitting ? "Saving..." : "Submit"}
                  </button>
                  <Link href="/vendors" className="cancelButton">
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

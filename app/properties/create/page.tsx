"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BladewindInput from "../../../components/BladewindInput";

export default function PropertyCreatePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  return (
    <>
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">Create Property</h4>
              <form
                className="form-horizontal"
                action="#"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (submitting) return;
                  setError("");
                  const form = event.currentTarget;
                  const data = new FormData(form);
                  const propertyName = String(data.get("property_name") || "").trim();
                  const propertyAddress = String(data.get("property_address") || "").trim();
                  if (!propertyName || !propertyAddress) {
                    setError("Property name and address are required.");
                    return;
                  }
                  setSubmitting(true);
                  fetch("/api/properties", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      property_name: propertyName,
                      property_address: propertyAddress,
                    }),
                  })
                    .then(async (res) => {
                      if (!res.ok) {
                        const payload = await res.json().catch(() => ({}));
                        const message =
                          payload?.error || `Failed to save (status ${res.status}).`;
                        throw new Error(message);
                      }
                      router.push("/properties");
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
                    <BladewindInput
                      id="property_name"
                      name="property_name"
                      label="Property Name"
                      required
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput
                      id="property_address"
                      name="property_address"
                      label="Property Address"
                      required
                    />
                  </div>
                </div>
                <div className="d-flex justify-content-end align-items-center gap-3">
                  <button type="submit" className="customButton" disabled={submitting}>
                    {submitting ? "Saving..." : "Submit"}
                  </button>
                  <Link href="/properties" className="cancelButton">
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

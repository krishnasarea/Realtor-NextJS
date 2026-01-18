"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BladewindInput from "../../../components/BladewindInput";

const statusOptions = ["available", "in_use", "maintenance"];

export default function ToolCreatePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  return (
    <>
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">Create Tool</h4>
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
                  const status = String(data.get("status") || "").trim();
                  if (!name) {
                    setError("Tool name is required.");
                    return;
                  }
                  setSubmitting(true);
                  fetch("/api/tools", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, status }),
                  })
                    .then(async (res) => {
                      if (!res.ok) {
                        const payload = await res.json().catch(() => ({}));
                        const message = payload?.error || `Failed to save (status ${res.status}).`;
                        throw new Error(message);
                      }
                      router.push("/tools");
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
                    <BladewindInput id="name" name="name" label="Tool Name" required />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="status">
                      Status
                    </label>
                    <select id="status" name="status" className="form-control" defaultValue="available">
                      {statusOptions.map((option) => (
                        <option key={option} value={option}>
                          {option.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="d-flex justify-content-end align-items-center gap-3">
                  <button type="submit" className="customButton" disabled={submitting}>
                    {submitting ? "Saving..." : "Submit"}
                  </button>
                  <Link href="/tools" className="cancelButton">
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

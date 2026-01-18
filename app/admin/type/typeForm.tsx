"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type TypeFormProps = {
  id?: string;
  initialLabel?: string | null;
  viewMode?: boolean;
};

export default function TypeForm({ id, initialLabel, viewMode = false }: TypeFormProps) {
  const router = useRouter();
  const resolvedId = useMemo(() => id, [id]);

  const [label, setLabel] = useState(initialLabel ?? "");
  const [loading, setLoading] = useState(Boolean(resolvedId && initialLabel === undefined));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!resolvedId || initialLabel !== undefined) return;
    const loadType = async () => {
      try {
        const res = await fetch(`/api/admin/types/${resolvedId}`);
        if (!res.ok) throw new Error("Failed to load type.");
        const payload = await res.json();
        setLabel(payload.system_lable || "");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load type.");
      } finally {
        setLoading(false);
      }
    };
    loadType();
  }, [resolvedId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (viewMode) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(resolvedId ? `/api/admin/types/${resolvedId}` : "/api/admin/types", {
        method: resolvedId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: label }),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload?.error || "Failed to save type.");
      }
      router.push("/admin/type");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save type.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-muted">Loading...</div>;
  }

  return (
    <>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">{resolvedId ? (viewMode ? "View Type" : "Update Type") : "Create Type"}</h4>
              <form className="form-horizontal" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="type_label">
                      Type
                    </label>
                    <input
                      id="type_label"
                      name="type"
                      className="form-control"
                      value={label}
                      onChange={(event) => setLabel(event.target.value)}
                      disabled={viewMode}
                      required
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10"></div>
                </div>
                <div className="d-flex justify-content-end align-items-center gap-3">
                  {!viewMode && (
                    <button type="submit" className="customButton" disabled={saving}>
                      {saving ? "Saving..." : "Submit"}
                    </button>
                  )}
                  <button
                    type="button"
                    className="cancelButton"
                    onClick={() => router.push("/admin/type")}
                  >
                    {viewMode ? "Close" : "Cancel"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

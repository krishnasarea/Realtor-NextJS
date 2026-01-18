"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type DateFormProps = {
  id?: string;
  initialTitle?: string | null;
  initialShow?: boolean | null;
  viewMode?: boolean;
};

export default function DateForm({ id, initialTitle, initialShow, viewMode = false }: DateFormProps) {
  const router = useRouter();
  const resolvedId = useMemo(() => id, [id]);

  const [title, setTitle] = useState(initialTitle ?? "");
  const [show, setShow] = useState(initialShow ?? true);
  const [loading, setLoading] = useState(Boolean(resolvedId && initialTitle === undefined));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!resolvedId || initialTitle !== undefined) return;
    const loadDate = async () => {
      try {
        const res = await fetch(`/api/admin/dates/${resolvedId}`);
        if (!res.ok) throw new Error("Failed to load date.");
        const payload = await res.json();
        setTitle(payload.title || "");
        setShow(Boolean(payload.show));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load date.");
      } finally {
        setLoading(false);
      }
    };
    loadDate();
  }, [resolvedId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (viewMode) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(resolvedId ? `/api/admin/dates/${resolvedId}` : "/api/admin/dates", {
        method: resolvedId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, show }),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload?.error || "Failed to save date.");
      }
      router.push("/admin/dates");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save date.");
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
              <h4 className="card-title">{resolvedId ? (viewMode ? "View Date" : "Update Date") : "Create Date"}</h4>
              <form className="form-horizontal" onSubmit={handleSubmit}>
                <div className="form-row align-items-center">
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="title">
                      Date Name
                    </label>
                    <input
                      id="title"
                      name="title"
                      className="form-control"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      disabled={viewMode}
                      required
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="show">
                      Show on Transaction
                    </label>
                    <div className="d-flex align-items-center" style={{ height: 43 }}>
                      <label className="toggle-switch">
                        <input
                          type="checkbox"
                          name="show"
                          id="show"
                          checked={show}
                          disabled={viewMode}
                          onChange={(event) => setShow(event.target.checked)}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                      <span className="ml-2 text-muted">{show ? "Yes" : "No"}</span>
                    </div>
                  </div>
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
                    onClick={() => router.push("/admin/dates")}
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

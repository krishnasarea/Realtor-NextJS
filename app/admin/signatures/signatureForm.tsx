"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import TiptapEditor from "../../../components/TiptapEditor";

type SignatureFormProps = {
  id?: string;
  initialTitle?: string | null;
  initialContent?: string | null;
  initialIsDefault?: boolean | null;
  viewMode?: boolean;
};

export default function SignatureForm({
  id,
  initialTitle,
  initialContent,
  initialIsDefault,
  viewMode = false,
}: SignatureFormProps) {
  const router = useRouter();
  const resolvedId = useMemo(() => id, [id]);

  const [title, setTitle] = useState(initialTitle ?? "");
  const [content, setContent] = useState(initialContent ?? "");
  const [isDefault, setIsDefault] = useState(initialIsDefault ?? false);
  const [loading, setLoading] = useState(Boolean(resolvedId && initialTitle === undefined));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!resolvedId || initialTitle !== undefined) return;
    const loadSignature = async () => {
      try {
        const res = await fetch(`/api/admin/signatures/${resolvedId}`);
        if (!res.ok) throw new Error("Failed to load signature.");
        const payload = await res.json();
        setTitle(payload.title || "");
        setContent(payload.content || "");
        setIsDefault(Boolean(payload.is_default));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load signature.");
      } finally {
        setLoading(false);
      }
    };
    loadSignature();
  }, [resolvedId, initialTitle]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (viewMode) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(resolvedId ? `/api/admin/signatures/${resolvedId}` : "/api/admin/signatures", {
        method: resolvedId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, is_default: isDefault }),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload?.error || "Failed to save signature.");
      }
      router.push("/admin/signatures");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save signature.");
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
              <h4 className="card-title">
                {resolvedId ? (viewMode ? "View Signature" : "Update Signature") : "Create Signature"}
              </h4>
              <form className="form-horizontal" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="signature_title">
                      Title
                    </label>
                    <input
                      id="signature_title"
                      name="title"
                      className="form-control"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      disabled={viewMode}
                      required
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10 d-flex align-items-end">
                    <label className="toggle-switch mb-0">
                      <input
                        type="checkbox"
                        checked={isDefault}
                        onChange={(event) => setIsDefault(event.target.checked)}
                        disabled={viewMode}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span className="ml-2">Default Signature</span>
                  </div>
                </div>
                <div className="form-group fsize-10">
                  <label className="control-label">Signature Content</label>
                  <TiptapEditor value={content} onChange={setContent} editable={!viewMode} placeholder="Write signature..." />
                </div>

                <div className="d-flex justify-content-end align-items-center gap-3">
                  {!viewMode && (
                    <button type="submit" className="customButton" disabled={saving}>
                      {saving ? "Saving..." : "Submit"}
                    </button>
                  )}
                  <button type="button" className="cancelButton" onClick={() => router.push("/admin/signatures")}>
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

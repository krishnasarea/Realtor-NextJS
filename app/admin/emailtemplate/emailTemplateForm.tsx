"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import TiptapEditor from "../../../components/TiptapEditor";

type EmailTemplateFormProps = {
  id?: string;
  initialTitle?: string | null;
  initialSubject?: string | null;
  initialBody?: string | null;
  initialIsAuto?: boolean | null;
  initialIsBcc?: boolean | null;
  viewMode?: boolean;
};

export default function EmailTemplateForm({
  id,
  initialTitle,
  initialSubject,
  initialBody,
  initialIsAuto,
  initialIsBcc,
  viewMode = false,
}: EmailTemplateFormProps) {
  const router = useRouter();
  const resolvedId = useMemo(() => id, [id]);

  const [title, setTitle] = useState(initialTitle ?? "");
  const [subject, setSubject] = useState(initialSubject ?? "");
  const [body, setBody] = useState(initialBody ?? "");
  const [isAuto, setIsAuto] = useState(initialIsAuto ?? false);
  const [isBcc, setIsBcc] = useState(initialIsBcc ?? false);
  const [loading, setLoading] = useState(Boolean(resolvedId && initialTitle === undefined));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!resolvedId || initialTitle !== undefined) return;
    const loadTemplate = async () => {
      try {
        const res = await fetch(`/api/admin/emailtemplate/${resolvedId}`);
        if (!res.ok) throw new Error("Failed to load email template.");
        const payload = await res.json();
        setTitle(payload.title || "");
        setSubject(payload.email_subject || "");
        setBody(payload.email_body || "");
        setIsAuto(Boolean(payload.is_auto));
        setIsBcc(Boolean(payload.is_bcc));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load email template.");
      } finally {
        setLoading(false);
      }
    };
    loadTemplate();
  }, [resolvedId, initialTitle]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (viewMode) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(
        resolvedId ? `/api/admin/emailtemplate/${resolvedId}` : "/api/admin/emailtemplate",
        {
          method: resolvedId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            email_subject: subject,
            email_body: body,
            is_bcc: isBcc,
            is_auto: isAuto,
          }),
        }
      );
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload?.error || "Failed to save email template.");
      }
      router.push("/admin/emailtemplate");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save email template.");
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
                {resolvedId ? (viewMode ? "View Email Template" : "Update Email Template") : "Create Email Template"}
              </h4>
              <form className="form-horizontal" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="template_title">
                      Template Name
                    </label>
                    <input
                      id="template_title"
                      name="title"
                      className="form-control"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      disabled={viewMode}
                      required
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="email_subject">
                      Email Subject
                    </label>
                    <input
                      id="email_subject"
                      name="email_subject"
                      className="form-control"
                      value={subject}
                      onChange={(event) => setSubject(event.target.value)}
                      disabled={viewMode}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10 d-flex align-items-end">
                    <label className="toggle-switch mb-0">
                      <input
                        type="checkbox"
                        checked={isAuto}
                        onChange={(event) => setIsAuto(event.target.checked)}
                        disabled={viewMode}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span className="ml-2">Auto Send</span>
                  </div>
                  <div className="form-group col-md-6 fsize-10 d-flex align-items-end">
                    <label className="toggle-switch mb-0">
                      <input
                        type="checkbox"
                        checked={isBcc}
                        onChange={(event) => setIsBcc(event.target.checked)}
                        disabled={viewMode}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span className="ml-2">BCC Agent</span>
                  </div>
                </div>
                <div className="form-group fsize-10">
                  <label className="control-label">Email Body</label>
                  <TiptapEditor value={body} onChange={setBody} editable={!viewMode} placeholder="Write email..." />
                </div>

                <div className="d-flex justify-content-end align-items-center gap-3">
                  {!viewMode && (
                    <button type="submit" className="customButton" disabled={saving}>
                      {saving ? "Saving..." : "Submit"}
                    </button>
                  )}
                  <button type="button" className="cancelButton" onClick={() => router.push("/admin/emailtemplate")}>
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

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type EmailConfigFormProps = {
  id?: string;
  initialSmtpServer?: string | null;
  initialPort?: number | null;
  initialUsername?: string | null;
  initialPassword?: string | null;
  initialEncryption?: string | null;
  initialIsActive?: boolean | null;
  viewMode?: boolean;
};

export default function EmailConfigForm({
  id,
  initialSmtpServer,
  initialPort,
  initialUsername,
  initialPassword,
  initialEncryption,
  initialIsActive,
  viewMode = false,
}: EmailConfigFormProps) {
  const router = useRouter();
  const resolvedId = useMemo(() => id, [id]);

  const [smtpServer, setSmtpServer] = useState(initialSmtpServer ?? "");
  const [port, setPort] = useState(initialPort ? String(initialPort) : "");
  const [username, setUsername] = useState(initialUsername ?? "");
  const [password, setPassword] = useState(initialPassword ?? "");
  const [encryption, setEncryption] = useState(initialEncryption ?? "");
  const [isActive, setIsActive] = useState(initialIsActive ?? false);
  const [loading, setLoading] = useState(Boolean(resolvedId && initialSmtpServer === undefined));
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testMessage, setTestMessage] = useState("");
  const [testError, setTestError] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!resolvedId || initialSmtpServer !== undefined) return;
    const loadConfig = async () => {
      try {
        const res = await fetch(`/api/admin/emailconfig/${resolvedId}`);
        if (!res.ok) throw new Error("Failed to load email config.");
        const payload = await res.json();
        setSmtpServer(payload.smtp_server || "");
        setPort(payload.port ? String(payload.port) : "");
        setUsername(payload.username || "");
        setPassword(payload.password || "");
        setEncryption(payload.encryption || "");
        setIsActive(Boolean(payload.is_active));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load email config.");
      } finally {
        setLoading(false);
      }
    };
    loadConfig();
  }, [resolvedId, initialSmtpServer]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (viewMode) return;
    setSaving(true);
    setError("");
    try {
      const payload = {
        smtp_server: smtpServer,
        port,
        username,
        password,
        encryption,
        is_active: isActive,
      };
      const res = await fetch(resolvedId ? `/api/admin/emailconfig/${resolvedId}` : "/api/admin/emailconfig", {
        method: resolvedId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const response = await res.json().catch(() => ({}));
        throw new Error(response?.error || "Failed to save email config.");
      }
      router.push("/admin/emailconfig");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save email config.");
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!resolvedId) return;
    setTesting(true);
    setTestError("");
    setTestMessage("");
    try {
      const res = await fetch(`/api/admin/emailconfig/${resolvedId}/test`, { method: "POST" });
      if (!res.ok) {
        const response = await res.json().catch(() => ({}));
        throw new Error(response?.error || "Failed to send test email.");
      }
      const payload = await res.json();
      setTestMessage(payload?.message || "Test email sent.");
    } catch (err) {
      setTestError(err instanceof Error ? err.message : "Failed to send test email.");
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return <div className="text-muted">Loading...</div>;
  }

  return (
    <>
      {error && <div className="alert alert-danger">{error}</div>}
      {testMessage && <div className="alert alert-success">{testMessage}</div>}
      {testError && <div className="alert alert-danger">{testError}</div>}
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">
                {resolvedId ? (viewMode ? "View Email Config" : "Update Email Config") : "Create Email Config"}
              </h4>
              <form className="form-horizontal" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="smtp_server">
                      SMTP Server
                    </label>
                    <input
                      id="smtp_server"
                      name="smtp_server"
                      className="form-control"
                      value={smtpServer}
                      onChange={(event) => setSmtpServer(event.target.value)}
                      disabled={viewMode}
                      required
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="port">
                      Port
                    </label>
                    <input
                      id="port"
                      name="port"
                      className="form-control"
                      value={port}
                      onChange={(event) => setPort(event.target.value)}
                      disabled={viewMode}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="username">
                      Username
                    </label>
                    <input
                      id="username"
                      name="username"
                      className="form-control"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      disabled={viewMode}
                      required
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="password">
                      Password
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      className="form-control"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      disabled={viewMode}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="encryption">
                      Encryption
                    </label>
                    <input
                      id="encryption"
                      name="encryption"
                      className="form-control"
                      value={encryption}
                      onChange={(event) => setEncryption(event.target.value)}
                      disabled={viewMode}
                      required
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10 d-flex align-items-end">
                    <label className="toggle-switch mb-0">
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(event) => setIsActive(event.target.checked)}
                        disabled={viewMode}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span className="ml-2">Active</span>
                  </div>
                </div>

                <div className="d-flex justify-content-end align-items-center gap-3">
                  {!viewMode && (
                    <>
                      {resolvedId && (
                        <button
                          type="button"
                          className="btn btn-light"
                          onClick={handleTest}
                          disabled={testing}
                        >
                          {testing ? "Testing..." : "Send Test"}
                        </button>
                      )}
                      <button type="submit" className="customButton" disabled={saving}>
                        {saving ? "Saving..." : "Submit"}
                      </button>
                    </>
                  )}
                  <button type="button" className="cancelButton" onClick={() => router.push("/admin/emailconfig")}>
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

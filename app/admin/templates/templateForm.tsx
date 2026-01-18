"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type MetaOption = { id: number; system_lable?: string; title?: string; template_name?: string; email_subject?: string };

type TaskRow = {
  id?: number;
  task_name: string;
  mail_template_id: string;
  assign_to_role_id: string;
  due_date_id: string;
};

type TemplateFormProps = {
  id?: string;
  initialTemplateName?: string | null;
  initialTasks?: TaskRow[] | null;
  initialRoles?: MetaOption[] | null;
  initialDates?: MetaOption[] | null;
  initialEmailTemplates?: MetaOption[] | null;
  viewMode?: boolean;
};

export default function TemplateForm({
  id,
  initialTemplateName,
  initialTasks,
  initialRoles,
  initialDates,
  initialEmailTemplates,
  viewMode = false,
}: TemplateFormProps) {
  const router = useRouter();
  const resolvedId = useMemo(() => id, [id]);

  const [templateName, setTemplateName] = useState(initialTemplateName ?? "");
  const [tasks, setTasks] = useState<TaskRow[]>(initialTasks ?? []);
  const [roles, setRoles] = useState<MetaOption[]>(initialRoles ?? []);
  const [dates, setDates] = useState<MetaOption[]>(initialDates ?? []);
  const [emailTemplates, setEmailTemplates] = useState<MetaOption[]>(initialEmailTemplates ?? []);
  const [loading, setLoading] = useState(Boolean(resolvedId && initialTemplateName === undefined));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialRoles !== undefined && initialDates !== undefined && initialEmailTemplates !== undefined) return;
    const loadMeta = async () => {
      try {
        const res = await fetch("/api/admin/templates/meta");
        if (!res.ok) throw new Error("Failed to load template options.");
        const payload = await res.json();
        setRoles(Array.isArray(payload.roles) ? payload.roles : []);
        setDates(Array.isArray(payload.dates) ? payload.dates : []);
        setEmailTemplates(Array.isArray(payload.emailTemplates) ? payload.emailTemplates : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load template options.");
      }
    };
    loadMeta();
  }, [initialRoles, initialDates, initialEmailTemplates]);

  useEffect(() => {
    if (!resolvedId || initialTemplateName !== undefined) return;
    const loadTemplate = async () => {
      try {
        const res = await fetch(`/api/admin/templates/${resolvedId}`);
        if (!res.ok) throw new Error("Failed to load template.");
        const payload = await res.json();
        setTemplateName(payload.template_name || "");
        if (Array.isArray(payload.tasks)) {
          setTasks(
            payload.tasks.map((task: any) => ({
              id: task.id,
              task_name: task.task_name || "",
              mail_template_id: task.mail_template_id ? String(task.mail_template_id) : "",
              assign_to_role_id: task.assign_to_role_id ? String(task.assign_to_role_id) : "",
              due_date_id: task.due_date_id ? String(task.due_date_id) : "",
            }))
          );
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load template.");
      } finally {
        setLoading(false);
      }
    };
    loadTemplate();
  }, [resolvedId, initialTemplateName]);

  const updateTask = (index: number, patch: Partial<TaskRow>) => {
    setTasks((prev) => prev.map((task, idx) => (idx === index ? { ...task, ...patch } : task)));
  };

  const addTask = () => {
    setTasks((prev) => [
      ...prev,
      { task_name: "", mail_template_id: "", assign_to_role_id: "", due_date_id: "" },
    ]);
  };

  const removeTask = (index: number) => {
    setTasks((prev) => prev.filter((_, idx) => idx !== index));
  };

  const moveTask = (index: number, direction: number) => {
    setTasks((prev) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(nextIndex, 0, moved);
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (viewMode) return;
    setSaving(true);
    setError("");

    const trimmedName = templateName.trim();
    if (!trimmedName) {
      setError("Template name is required.");
      setSaving(false);
      return;
    }

    if (tasks.some((task) => task.task_name.trim().length === 0)) {
      setError("Each task needs a name.");
      setSaving(false);
      return;
    }

    const trimmedTasks = tasks
      .map((task) => ({
        task_name: task.task_name.trim(),
        mail_template_id: task.mail_template_id ? Number(task.mail_template_id) : null,
        assign_to_role_id: task.assign_to_role_id ? Number(task.assign_to_role_id) : null,
        due_date_id: task.due_date_id ? Number(task.due_date_id) : null,
      }))
      .filter((task) => task.task_name.length > 0);

    try {
      const res = await fetch(resolvedId ? `/api/admin/templates/${resolvedId}` : "/api/admin/templates", {
        method: resolvedId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template_name: trimmedName, tasks: trimmedTasks }),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload?.error || "Failed to save template.");
      }
      router.push("/admin/templates");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save template.");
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
                {resolvedId ? (viewMode ? "View Template" : "Update Template") : "Create Template"}
              </h4>
              <form className="form-horizontal" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="template_name">
                      Template Name
                    </label>
                    <input
                      id="template_name"
                      name="template_name"
                      className="form-control"
                      value={templateName}
                      onChange={(event) => setTemplateName(event.target.value)}
                      disabled={viewMode}
                      required
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10"></div>
                </div>

                <div className="d-flex justify-content-between align-items-center mt-4">
                  <h5 className="mb-0">Tasks</h5>
                  {!viewMode && (
                    <button type="button" className="customButton" onClick={addTask}>
                      <i className="menu-icon mdi mdi-plus"></i>
                      <span>Add Task</span>
                    </button>
                  )}
                </div>

                <div className="table-responsive mt-3">
                  <table className="table template-task-table">
                    <thead>
                      <tr>
                        <th style={{ width: 70 }}>Order</th>
                        <th style={{ minWidth: 180 }}>Task Name</th>
                        <th>Email Template</th>
                        <th>Assign To Role</th>
                        <th>Due Date</th>
                        {!viewMode && <th style={{ width: 120 }}></th>}
                      </tr>
                    </thead>
                    <tbody>
                      {tasks.map((task, index) => (
                        <tr key={task.id ?? index}>
                          <td>{index + 1}</td>
                          <td>
                            <input
                              className="form-control"
                              value={task.task_name}
                              onChange={(event) => updateTask(index, { task_name: event.target.value })}
                              disabled={viewMode}
                              required
                            />
                          </td>
                          <td>
                            <select
                              className="form-control"
                              value={task.mail_template_id}
                              onChange={(event) => updateTask(index, { mail_template_id: event.target.value })}
                              disabled={viewMode}
                            >
                              <option value="">Select Template</option>
                              {emailTemplates.map((template) => (
                                <option key={template.id} value={String(template.id)}>
                                  {template.title}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <select
                              className="form-control"
                              value={task.assign_to_role_id}
                              onChange={(event) => updateTask(index, { assign_to_role_id: event.target.value })}
                              disabled={viewMode}
                            >
                              <option value="">Select Role</option>
                              {roles.map((role) => (
                                <option key={role.id} value={String(role.id)}>
                                  {role.system_lable}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <select
                              className="form-control"
                              value={task.due_date_id}
                              onChange={(event) => updateTask(index, { due_date_id: event.target.value })}
                              disabled={viewMode}
                            >
                              <option value="">Select Date</option>
                              {dates.map((date) => (
                                <option key={date.id} value={String(date.id)}>
                                  {date.title}
                                </option>
                              ))}
                            </select>
                          </td>
                          {!viewMode && (
                            <td>
                              <div className="d-flex gap-2">
                                <button
                                  type="button"
                                  className="btn btn-light btn-sm"
                                  onClick={() => moveTask(index, -1)}
                                  disabled={index === 0}
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-light btn-sm"
                                  onClick={() => moveTask(index, 1)}
                                  disabled={index === tasks.length - 1}
                                >
                                  ↓
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => removeTask(index)}
                                >
                                  Remove
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                      {tasks.length === 0 && (
                        <tr>
                          <td colSpan={viewMode ? 5 : 6} className="text-center text-muted">
                            No tasks added.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="d-flex justify-content-end align-items-center gap-3">
                  {!viewMode && (
                    <button type="submit" className="customButton" disabled={saving}>
                      {saving ? "Saving..." : "Submit"}
                    </button>
                  )}
                  <button type="button" className="cancelButton" onClick={() => router.push("/admin/templates")}>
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

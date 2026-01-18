"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

type TemplateRow = {
  id: number;
  title: string;
  email_subject: string;
  is_auto: boolean;
  is_bcc: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

type SortKey = "title" | "email_subject" | "created_at" | "updated_at" | "sort_order";

function parseNumber(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export default function EmailTemplateClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState("");
  const [rows, setRows] = useState<TemplateRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragMode, setDragMode] = useState(false);
  const [dragId, setDragId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; label: string } | null>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = searchParams.get("search") ?? "";
  const sortBy = (searchParams.get("sort_by") as SortKey) || "sort_order";
  const order = searchParams.get("order") === "asc" ? "asc" : "desc";
  const perPage = [10, 25, 50].includes(parseNumber(searchParams.get("per_page"), 10))
    ? parseNumber(searchParams.get("per_page"), 10)
    : 10;
  const page = Math.max(1, parseNumber(searchParams.get("page"), 1));

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    if (searchInput === search) return;
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      updateParams({ search: searchInput.trim(), page: "1" });
    }, 250);
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchInput, search]);

  const effectiveSearch = searchInput.trim();

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          search: effectiveSearch,
          sort_by: sortBy,
          order,
          per_page: String(perPage),
          page: String(page),
        });
        const res = await fetch(`/api/admin/emailtemplate?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to fetch email templates.");
        const payload = await res.json();
        setRows(Array.isArray(payload.data) ? payload.data : []);
        setTotal(Number.isFinite(payload.total) ? payload.total : 0);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setRows([]);
          setTotal(0);
          setError(err instanceof Error ? err.message : "Failed to fetch email templates.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    return () => controller.abort();
  }, [effectiveSearch, sortBy, order, perPage, page]);

  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(page, totalPages);

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    const query = params.toString();
    router.push(query ? `/admin/emailtemplate?${query}` : "/admin/emailtemplate");
  };

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      updateParams({ order: order === "asc" ? "desc" : "asc", page: "1" });
    } else {
      updateParams({ sort_by: key, order: "asc", page: "1" });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/emailtemplate/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete email template.");
      setRows((prev) => prev.filter((row) => row.id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
      if (rows.length === 1 && currentPage > 1) {
        updateParams({ page: String(currentPage - 1) });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete email template.");
    }
  };

  const handleSaveOrder = async () => {
    try {
      const orderPayload = rows.map((row) => row.id);
      const res = await fetch("/api/admin/emailtemplate/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: orderPayload }),
      });
      if (!res.ok) throw new Error("Failed to save order.");
      setDragMode(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save order.");
    }
  };

  const handleDragOver = (targetId: number) => {
    if (!dragMode || dragId === null || dragId === targetId) return;
    setRows((prev) => {
      const fromIndex = prev.findIndex((row) => row.id === dragId);
      const toIndex = prev.findIndex((row) => row.id === targetId);
      if (fromIndex === -1 || toIndex === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const orderHelpVisible = useMemo(() => dragMode, [dragMode]);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-2 flex-xs-column align-xs-items-start">
        <h4 className="card-title">Email Templates</h4>
        <div className="d-flex gap-2">
          <form id="search-form" action="#" method="GET" onSubmit={(e) => e.preventDefault()}>
            <div className="d-flex gap-2">
              <img
                id="clear-btn"
                className="hand"
                height="43"
                width="35"
                src="/assets/images/filter.svg"
                alt=""
                onClick={() => updateParams({ search: null, page: "1" })}
              />
              <div className="searchBlock">
                <div className="formField">
                  <div className="customSearchInput">
                    <input
                      type="text"
                      id="search-input"
                      name="search"
                      placeholder="Search..."
                      value={searchInput}
                      autoComplete="off"
                      aria-autocomplete="none"
                      onChange={(event) => setSearchInput(event.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </form>
          <Link className="customButton" href="/admin/emailtemplate/create">
            <i className="menu-icon mdi mdi-plus"></i>
            <span>Add Template</span>
          </Link>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card">
            <div className="card-body">
              {error && <div className="alert alert-danger mb-3">{error}</div>}
              {orderHelpVisible && (
                <div className="alert alert-info mb-3" id="order-help">
                  <i className="mdi mdi-information-outline"></i>
                  Drag and drop rows to reorder. Click &quot;Save Order&quot; when done.
                </div>
              )}

              <div className="table-responsive">
                <div id="email-templates-table">
                  <table className={`table ${dragMode ? "sortable-enabled" : ""}`}>
                    <thead>
                      <tr>
                        <th style={{ width: 50 }}>Order</th>
                        <th>
                          <a
                            href="#"
                            data-sort="title"
                            className="sortable"
                            onClick={(event) => {
                              event.preventDefault();
                              handleSort("title");
                            }}
                          >
                            Template Name
                            {sortBy === "title" && (
                              <i className={`fa fa-arrow-${order === "asc" ? "up" : "down"}`}></i>
                            )}
                          </a>
                        </th>
                        <th>
                          <a
                            href="#"
                            data-sort="email_subject"
                            className="sortable"
                            onClick={(event) => {
                              event.preventDefault();
                              handleSort("email_subject");
                            }}
                          >
                            Subject
                            {sortBy === "email_subject" && (
                              <i className={`fa fa-arrow-${order === "asc" ? "up" : "down"}`}></i>
                            )}
                          </a>
                        </th>
                        <th>Auto</th>
                        <th>BCC</th>
                        <th>
                          <a
                            href="#"
                            data-sort="created_at"
                            className="sortable"
                            onClick={(event) => {
                              event.preventDefault();
                              handleSort("created_at");
                            }}
                          >
                            Created On
                            {sortBy === "created_at" && (
                              <i className={`fa fa-arrow-${order === "asc" ? "up" : "down"}`}></i>
                            )}
                          </a>
                        </th>
                        <th>
                          <a
                            href="#"
                            data-sort="updated_at"
                            className="sortable"
                            onClick={(event) => {
                              event.preventDefault();
                              handleSort("updated_at");
                            }}
                          >
                            Modified On
                            {sortBy === "updated_at" && (
                              <i className={`fa fa-arrow-${order === "asc" ? "up" : "down"}`}></i>
                            )}
                          </a>
                        </th>
                        <th style={{ width: 76 }}></th>
                      </tr>
                    </thead>
                    <tbody id="sortable-table">
                      {rows.map((item, index) => (
                        <tr
                          key={item.id}
                          data-id={item.id}
                          className={dragMode ? "sortable-row" : undefined}
                          draggable={dragMode}
                          onDragStart={() => setDragId(item.id)}
                          onDragEnd={() => setDragId(null)}
                          onDragOver={(event) => {
                            event.preventDefault();
                            handleDragOver(item.id);
                          }}
                        >
                          <td className="drag-handle">
                            <div className="d-flex align-items-center justify-content-center" style={{ height: "100%" }}>
                              <i className="mdi mdi-drag-vertical text-muted drag-visual"></i>
                              <span className="order-badge ml-0">
                                {dragMode ? index + 1 : item.sort_order || index + 1}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div className="d-flex gap-2 align-items-center">
                              <Link href={`/admin/emailtemplate/${item.id}`}>
                                <i className="mdi mdi-pencil-box icon"></i>
                              </Link>
                              <Link href={`/admin/emailtemplate/${item.id}?viewMode=true`}>{item.title}</Link>
                            </div>
                          </td>
                          <td>{item.email_subject}</td>
                          <td>{item.is_auto ? "Yes" : "No"}</td>
                          <td>{item.is_bcc ? "Yes" : "No"}</td>
                          <td>{new Date(item.created_at).toLocaleString()}</td>
                          <td>{new Date(item.updated_at).toLocaleString()}</td>
                          <td>
                            <div className="d-flex">
                              <button
                                type="button"
                                className="btn-del"
                                onClick={() => setDeleteTarget({ id: item.id, label: item.title })}
                              >
                                <i className="mdi mdi-delete deleteIcon"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {loading && (
                        <tr>
                          <td colSpan={8} className="text-center text-muted">
                            Loading...
                          </td>
                        </tr>
                      )}
                      {!loading && rows.length === 0 && (
                        <tr>
                          <td colSpan={8} className="text-center text-muted">
                            No email templates found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <form
                id="pagination-form"
                action="#"
                method="GET"
                className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2"
                onSubmit={(event) => event.preventDefault()}
              >
                <div className="d-flex align-items-center gap-2">
                  <button
                    id="toggle-drag-btn"
                    className={`btn btn-outline-${dragMode ? "danger" : "primary"} btn-sm`}
                    onClick={(event) => {
                      event.preventDefault();
                      setDragMode((prev) => !prev);
                    }}
                  >
                    <i className={`mdi ${dragMode ? "mdi-lock-outline" : "mdi-drag-vertical"}`}></i>
                    {dragMode ? " Disable Drag Mode" : " Enable Drag Mode"}
                  </button>
                  {dragMode && (
                    <button
                      id="save-order-btn"
                      className="customButton"
                      onClick={(event) => {
                        event.preventDefault();
                        handleSaveOrder();
                      }}
                    >
                      <i className="menu-icon mdi mdi-content-save"></i>
                      <span>Save Order</span>
                    </button>
                  )}
                </div>
                <div className="d-flex align-items-center gap-2">
                  <label htmlFor="per-page" style={{ marginBottom: 0, fontSize: 12 }}>
                    Records per page:
                  </label>
                  <select
                    name="per_page"
                    id="per-page"
                    className="form-control"
                    style={{ width: 100, height: 43 }}
                    value={perPage}
                    onChange={(event) => updateParams({ per_page: event.target.value, page: "1" })}
                  >
                    <option value="10">10</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                  </select>
                  <div id="pagination" className="d-flex align-items-center">
                    <ul className="pagination mb-0">
                      <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                        <button
                          className="page-link"
                          type="button"
                          onClick={() => updateParams({ page: String(Math.max(1, currentPage - 1)) })}
                        >
                          ‹
                        </button>
                      </li>
                      {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                        <li key={pageNumber} className={`page-item ${pageNumber === currentPage ? "active" : ""}`}>
                          <button
                            className="page-link"
                            type="button"
                            onClick={() => updateParams({ page: String(pageNumber) })}
                          >
                            {pageNumber}
                          </button>
                        </li>
                      ))}
                      <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                        <button
                          className="page-link"
                          type="button"
                          onClick={() => updateParams({ page: String(Math.min(totalPages, currentPage + 1)) })}
                        >
                          ›
                        </button>
                      </li>
                    </ul>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {deleteTarget && (
        <div className="add-year-backdrop" onClick={() => setDeleteTarget(null)}>
          <div className="add-year-dialog" onClick={(event) => event.stopPropagation()}>
            <h5>Delete Email Template</h5>
            <p className="text-muted mb-3">
              Delete <strong>{deleteTarget.label}</strong>? This action cannot be undone.
            </p>
            <div className="d-flex justify-content-end gap-2">
              <button className="btn btn-light" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  const id = deleteTarget.id;
                  setDeleteTarget(null);
                  handleDelete(id);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

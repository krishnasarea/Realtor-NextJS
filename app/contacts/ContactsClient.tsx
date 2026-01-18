"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type SortKey = "name" | "email" | "created_at";

type ContactRow = {
  id: number;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  mobile: string | null;
  created_at: string;
};

function parseNumber(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export default function ContactsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState("");
  const [rows, setRows] = useState<ContactRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; label: string } | null>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = searchParams.get("search") ?? "";
  const sortBy = (searchParams.get("sort_by") as SortKey) || "created_at";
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
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }
    searchTimeout.current = setTimeout(() => {
      updateParams({ search: searchInput.trim(), page: "1" });
    }, 250);
    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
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
        const res = await fetch(`/api/contacts?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to fetch contacts.");
        const payload = await res.json();
        setRows(Array.isArray(payload.data) ? payload.data : []);
        setTotal(Number.isFinite(payload.total) ? payload.total : 0);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setRows([]);
          setTotal(0);
          setError(err instanceof Error ? err.message : "Failed to fetch contacts.");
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
    router.push(query ? `/contacts?${query}` : "/contacts");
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
      const res = await fetch(`/api/contacts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete contact.");
      setRows((prev) => prev.filter((row) => row.id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
      if (rows.length === 1 && currentPage > 1) {
        updateParams({ page: String(currentPage - 1) });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete contact.");
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-2 flex-xs-column align-xs-items-start">
        <h4 className="card-title">Contacts</h4>
        <div className="d-flex gap-2">
          <form id="search-form" action="#" method="GET" onSubmit={(event) => event.preventDefault()}>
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
                      autoComplete="off"
                      aria-autocomplete="none"
                      value={searchInput}
                      onChange={(event) => setSearchInput(event.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </form>
          <Link className="customButton" href="/contacts/create">
            <i className="menu-icon mdi mdi-plus"></i>
            <span>Add Contact</span>
          </Link>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card">
            <div className="card-body">
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="table-responsive">
                <table className="table" id="contacts-table">
                  <thead>
                    <tr>
                      <th>
                        <a
                          href="#"
                          data-sort="name"
                          className="sortable"
                          onClick={(event) => {
                            event.preventDefault();
                            handleSort("name");
                          }}
                        >
                          Name
                          {sortBy === "name" && (
                            <i className={`fa fa-arrow-${order === "asc" ? "up" : "down"}`}></i>
                          )}
                        </a>
                      </th>
                      <th>
                        <a
                          href="#"
                          data-sort="email"
                          className="sortable"
                          onClick={(event) => {
                            event.preventDefault();
                            handleSort("email");
                          }}
                        >
                          Email
                          {sortBy === "email" && (
                            <i className={`fa fa-arrow-${order === "asc" ? "up" : "down"}`}></i>
                          )}
                        </a>
                      </th>
                      <th>Mobile</th>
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
                          Created
                          {sortBy === "created_at" && (
                            <i className={`fa fa-arrow-${order === "asc" ? "up" : "down"}`}></i>
                          )}
                        </a>
                      </th>
                      <th style={{ width: 76 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="d-flex gap-2 align-items-center">
                            <Link href={`/contacts/${item.id}`}>
                              <i className="mdi mdi-pencil-box icon"></i>
                            </Link>
                            <Link href={`/contacts/${item.id}?viewMode=true`}>
                              {[item.first_name, item.last_name].filter(Boolean).join(" ") || "View"}
                            </Link>
                          </div>
                        </td>
                        <td>{item.email || "-"}</td>
                        <td>{item.mobile || "-"}</td>
                        <td>{new Date(item.created_at).toLocaleDateString()}</td>
                        <td>
                          <div style={{ display: "flex" }}>
                            <button
                              type="button"
                              className="btn-del"
                              onClick={() =>
                                setDeleteTarget({
                                  id: item.id,
                                  label:
                                    [item.first_name, item.last_name].filter(Boolean).join(" ") || "this contact",
                                })
                              }
                            >
                              <i className="mdi mdi-delete deleteIcon"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {loading && (
                      <tr>
                        <td colSpan={5} className="text-center text-muted">
                          Loading...
                        </td>
                      </tr>
                    )}
                    {!loading && rows.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center text-muted">
                          No contacts found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <form
                id="pagination-form"
                action="#"
                method="GET"
                className="d-flex justify-content-end align-items-center mt-3 gap-2 flex-wrap"
                onSubmit={(event) => event.preventDefault()}
              >
                <div className="d-flex gap-2 align-items-center">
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
                </div>
                <div id="pagination">
                  <nav>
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
                  </nav>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {deleteTarget && (
        <div className="add-year-backdrop" onClick={() => setDeleteTarget(null)}>
          <div className="add-year-dialog" onClick={(event) => event.stopPropagation()}>
            <h5>Delete Contact</h5>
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

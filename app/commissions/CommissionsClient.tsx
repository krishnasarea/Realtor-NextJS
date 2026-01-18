"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

type CommissionRow = {
  id: number;
  year: number;
  checklist?: { id: number; checklist_name: string } | null;
  propertyRef?: { id: number; property_name: string | null } | null;
  property?: string | null;
  type?: string | null;
  commissionable_price?: number | null;
  to_agent_percent?: number | null;
  final_agent_commission?: number | null;
  total_gifts2buyer?: number | null;
  balance_to_client?: number | null;
  referral_bonus?: number | null;
  is_settled?: boolean | null;
  google_review_client?: boolean | null;
  google_review_spouse?: boolean | null;
  zillow_review_client?: boolean | null;
  zillow_review_spouse?: boolean | null;
};

type SummaryTotals = { commission: number; gifts: number };

type ApiResponse = {
  data: CommissionRow[];
  total: number;
  page: number;
  perPage: number;
  years: number[];
  yearTotals: SummaryTotals;
  overallTotals: SummaryTotals;
};

function formatMoney(value?: number | null) {
  const num = Number(value || 0);
  return `$${num.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export default function CommissionsClient() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [sort, setSort] = useState("num");
  const [direction, setDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [rows, setRows] = useState<CommissionRow[]>([]);
  const [total, setTotal] = useState(0);
  const [years, setYears] = useState<number[]>([]);
  const [yearTotals, setYearTotals] = useState<SummaryTotals>({ commission: 0, gifts: 0 });
  const [overallTotals, setOverallTotals] = useState<SummaryTotals>({ commission: 0, gifts: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);
  const [showAddYear, setShowAddYear] = useState(false);
  const [addYearValue, setAddYearValue] = useState(new Date().getFullYear());
  const [showYearMenu, setShowYearMenu] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; label: string } | null>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const yearMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchInput]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!showYearMenu) return;
      const target = event.target as Node;
      if (yearMenuRef.current && !yearMenuRef.current.contains(target)) {
        setShowYearMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showYearMenu]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          year: String(year),
          search,
          sort,
          direction,
          page: String(page),
          per_page: String(perPage),
        });
        const res = await fetch(`/api/commissions?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          throw new Error(payload?.error || "Failed to fetch commissions.");
        }
        const payload: ApiResponse = await res.json();
        setRows(payload.data || []);
        setTotal(payload.total || 0);
        setYears(payload.years || []);
        setYearTotals(payload.yearTotals || { commission: 0, gifts: 0 });
        setOverallTotals(payload.overallTotals || { commission: 0, gifts: 0 });
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Failed to load commissions.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    return () => controller.abort();
  }, [year, search, sort, direction, page, perPage, refreshTick]);

  const rowTotal = useMemo(() => (total > 0 ? total : rows.length), [total, rows.length]);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(page, totalPages);
  const yearOptions = useMemo(() => {
    const normalized = years
      .map((value) => Number(value))
      .filter((value) => Number.isFinite(value));
    const baseYear = Number.isFinite(year) ? year : new Date().getFullYear();
    const list = Array.from(new Set([baseYear, ...normalized]));
    return list.sort((a, b) => b - a);
  }, [year, years]);

  useEffect(() => {
    if (yearOptions.length === 0) return;
    if (!Number.isFinite(year) || !yearOptions.includes(year)) {
      setYear(yearOptions[0]);
    }
  }, [yearOptions, year]);

  const handleSort = (nextSort: string) => {
    if (sort === nextSort) {
      setDirection(direction === "asc" ? "desc" : "asc");
    } else {
      setSort(nextSort);
      setDirection("asc");
    }
  };

  const handleReviewToggle = async (id: number, field: string) => {
    try {
      await fetch(`/api/commissions/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ field }),
      });
      setRefreshTick((tick) => tick + 1);
    } catch {
      setError("Failed to update review.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await fetch(`/api/commissions/${id}`, { method: "DELETE" });
      setRefreshTick((tick) => tick + 1);
    } catch {
      setError("Failed to delete commission.");
    }
  };

  return (
    <>
      <div className="mb-3">
        <div className="d-flex align-items-center flex-wrap justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <h4 className="card-title mb-0">Commissions</h4>
          </div>
          <div className="d-flex gap-2 align-items-center flex-wrap justify-content-end">
            <form
              className="d-flex align-items-center gap-2 mb-0"
              style={{ flex: "0 0 300px", maxWidth: "300px" }}
              onSubmit={(e) => e.preventDefault()}
            >
              <div className="d-flex align-items-center gap-2" style={{ flex: 1, minWidth: 0 }}>
                <img
                  id="clear-search"
                  className="hand"
                  height="24"
                  width="24"
                  src="/assets/images/filter.svg"
                  alt="Clear Filter"
                  onClick={() => setSearchInput("")}
                />
                <div className="customSearchInput" style={{ flex: 1 }}>
                  <input
                    type="text"
                    name="search"
                    id="search-input"
                    placeholder="Search..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    style={{
                      width: "100%",
                      border: "1px solid #d7d7d7",
                      borderRadius: "20px",
                      padding: "10px 12px",
                      background: "#f4f7ff",
                    }}
                    autoComplete="off"
                    aria-autocomplete="none"
                  />
                </div>
              </div>
            </form>
            <div className="form-group mb-0" ref={yearMenuRef}>
              <button
                type="button"
                className="commission-year-button"
                onClick={() => setShowYearMenu((prev) => !prev)}
                aria-expanded={showYearMenu}
              >
                <span>{year}</span>
                <i className="mdi mdi-chevron-down"></i>
              </button>
              {showYearMenu && (
                <div className="commission-year-menu">
                  {yearOptions.map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={`commission-year-item ${value === year ? "active" : ""}`}
                      onClick={() => {
                        setYear(value);
                        setShowYearMenu(false);
                      }}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              className="customButton"
              id="add-year-btn"
              style={{ minWidth: 120 }}
              onClick={() => setShowAddYear(true)}
            >
              Add Year
            </button>
            <Link className="customButton" style={{ minWidth: 120 }} href={`/commissions/create?year=${year}`}>
              Add Entry
            </Link>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row mb-1">
        <div className="col-md-3 col-sm-6 grid-margin stretch-card">
          <div className="card card-statistics">
            <div className="card-body">
              <p className="text-muted mb-1">Year {year} Commission</p>
              <h4 className="font-weight-medium mb-0">{formatMoney(yearTotals.commission)}</h4>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6 grid-margin stretch-card">
          <div className="card card-statistics">
            <div className="card-body">
              <p className="text-muted mb-1">Year {year} Gifts</p>
              <h4 className="font-weight-medium mb-0">{formatMoney(yearTotals.gifts)}</h4>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6 grid-margin stretch-card">
          <div className="card card-statistics">
            <div className="card-body">
              <p className="text-muted mb-1">All Years Commission</p>
              <h4 className="font-weight-medium mb-0">{formatMoney(overallTotals.commission)}</h4>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6 grid-margin stretch-card">
          <div className="card card-statistics">
            <div className="card-body">
              <p className="text-muted mb-1">All Years Gifts</p>
              <h4 className="font-weight-medium mb-0">{formatMoney(overallTotals.gifts)}</h4>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th className="w-1 text-right" style={{ paddingRight: 12 }}>
                    <button
                      type="button"
                      className="btn btn-link p-0 d-inline-flex align-items-center gap-1 text-decoration-none"
                      onClick={() => handleSort("num")}
                    >
                      #
                      {sort === "num" && (
                        <i className={`mdi ${direction === "asc" ? "mdi-arrow-up" : "mdi-arrow-down"}`}></i>
                      )}
                    </button>
                  </th>
                  <th className="w-25">Transaction</th>
                  <th>Property</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th>%</th>
                  <th>Commission</th>
                  <th>Gifts2Buyer</th>
                  <th>Client Balance</th>
                  <th className="text-center">
                    <button
                      type="button"
                      className="btn btn-link p-0 d-inline-flex align-items-center gap-1 text-decoration-none"
                      onClick={() => handleSort("ref")}
                    >
                      RF
                      {sort === "ref" && (
                        <i className={`mdi ${direction === "asc" ? "mdi-arrow-up" : "mdi-arrow-down"}`}></i>
                      )}
                    </button>
                  </th>
                  <th className="text-center">
                    <button
                      type="button"
                      className="btn btn-link p-0 d-inline-flex align-items-center gap-1 text-decoration-none"
                      onClick={() => handleSort("settle")}
                    >
                      Settle
                      {sort === "settle" && (
                        <i className={`mdi ${direction === "asc" ? "mdi-arrow-up" : "mdi-arrow-down"}`}></i>
                      )}
                    </button>
                  </th>
                  <th>Reviews</th>
                  <th style={{ width: 50 }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((commission, index) => {
                  const offset = (currentPage - 1) * perPage;
                  const totalIndex = rowTotal - (offset + index);
                  const refVal = commission.referral_bonus ?? 0;
                  const refClass =
                    refVal === 0
                      ? "ref-dot ref-none"
                      : refVal > 0
                        ? "ref-dot ref-positive"
                        : "ref-dot ref-negative";
                  const settleClass = commission.is_settled ? "settle-dot settled" : "settle-dot unsettled";
                  const transactionLabel = commission.checklist?.checklist_name || "";
                  const propertyLabel =
                    commission.propertyRef?.property_name || commission.property || "—";
                  return (
                    <tr key={commission.id}>
                      <td className="align-middle d-flex align-items-center" style={{ gap: 2, paddingLeft: 0 }}>
                        <Link
                          href={`/commissions/${commission.id}`}
                          title="Edit"
                          className="d-inline-flex align-items-center"
                          style={{ marginLeft: -8 }}
                        >
                          <i className="mdi mdi-pencil-box icon"></i>
                        </Link>
                        <span>{totalIndex}</span>
                      </td>
                      <td>
                        {commission.checklist ? (
                          <span className="text-primary">{commission.checklist.checklist_name}</span>
                        ) : (
                          "N/A"
                        )}
                      </td>
                      <td>{propertyLabel}</td>
                      <td>{commission.type || "—"}</td>
                      <td>{formatMoney(commission.commissionable_price)}</td>
                      <td>{commission.to_agent_percent ?? "—"}</td>
                      <td>{formatMoney(commission.final_agent_commission)}</td>
                      <td>{formatMoney(commission.total_gifts2buyer)}</td>
                      <td>{formatMoney(commission.balance_to_client)}</td>
                      <td className="text-center">
                        <span className={refClass} title={`Referral Bonus: ${formatMoney(refVal)}`}></span>
                      </td>
                      <td className="text-center">
                        <span className={settleClass} title={commission.is_settled ? "Settled" : "Unsettled"}></span>
                      </td>
                      <td>
                        <div className="d-flex gap-1 align-items-center">
                          <button
                            type="button"
                            className={`badge ${commission.google_review_client ? "badge-success" : "badge-secondary"} pill-small pill-button`}
                            title="Toggle Google Client"
                            onClick={() => handleReviewToggle(commission.id, "google_review_client")}
                          >
                            G1
                          </button>
                          <button
                            type="button"
                            className={`badge ${commission.google_review_spouse ? "badge-success" : "badge-secondary"} pill-small pill-button`}
                            title="Toggle Google Spouse"
                            onClick={() => handleReviewToggle(commission.id, "google_review_spouse")}
                          >
                            G2
                          </button>
                          <button
                            type="button"
                            className={`badge ${commission.zillow_review_client ? "badge-info" : "badge-secondary"} pill-small pill-button`}
                            title="Toggle Zillow Client"
                            onClick={() => handleReviewToggle(commission.id, "zillow_review_client")}
                          >
                            Z1
                          </button>
                          <button
                            type="button"
                            className={`badge ${commission.zillow_review_spouse ? "badge-info" : "badge-secondary"} pill-small pill-button`}
                            title="Toggle Zillow Spouse"
                            onClick={() => handleReviewToggle(commission.id, "zillow_review_spouse")}
                          >
                            Z2
                          </button>
                        </div>
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          title="Delete"
                          style={{ paddingLeft: 6, paddingRight: 2 }}
                          onClick={() =>
                            setDeleteTarget({
                              id: commission.id,
                              label: transactionLabel || propertyLabel,
                            })
                          }
                        >
                          <i className="mdi mdi-trash-can-outline"></i>
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!loading && rows.length === 0 && (
                  <tr>
                    <td colSpan={13} className="text-center text-muted">
                      No commissions recorded for {year}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <form
            className="d-flex justify-content-end align-items-center mt-3 gap-2 flex-wrap"
            onSubmit={(e) => e.preventDefault()}
          >
            <div id="pagination">
              <nav>
                <ul className="pagination mb-0">
                  <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                    <button
                      className="page-link"
                      type="button"
                      onClick={() => setPage(Math.max(1, currentPage - 1))}
                    >
                      ‹
                    </button>
                  </li>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                    (pageNumber) => (
                      <li
                        key={pageNumber}
                        className={`page-item ${pageNumber === currentPage ? "active" : ""}`}
                      >
                        <button
                          className="page-link"
                          type="button"
                          onClick={() => setPage(pageNumber)}
                        >
                          {pageNumber}
                        </button>
                      </li>
                    )
                  )}
                  <li
                    className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}
                  >
                    <button
                      className="page-link"
                      type="button"
                      onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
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

      {showAddYear && (
        <div className="add-year-backdrop" onClick={() => setShowAddYear(false)}>
          <div
            className="add-year-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <h5>Add Year</h5>
            <p className="text-muted mb-2">Enter a year to pre-fill the new commission entry.</p>
            <input
              type="number"
              min="2000"
              max={new Date().getFullYear() + 5}
              id="add-year-input"
              className="form-control mb-3"
              value={addYearValue}
              onChange={(e) => setAddYearValue(Number(e.target.value))}
            />
            <div className="d-flex justify-content-end gap-2">
              <button className="btn btn-light" onClick={() => setShowAddYear(false)}>
                Cancel
              </button>
              <Link
                className="btn btn-primary"
                href={`/commissions/create?year=${addYearValue}`}
                onClick={() => setShowAddYear(false)}
              >
                Continue
              </Link>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="add-year-backdrop" onClick={() => setDeleteTarget(null)}>
          <div
            className="add-year-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <h5>Delete Commission Entry</h5>
            <p className="text-muted mb-3">
              Delete <strong>{deleteTarget.label || "this commission entry"}</strong>? This action cannot be undone.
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

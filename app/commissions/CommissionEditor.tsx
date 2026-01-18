"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type Checklist = { id: number; checklist_name: string };
type Property = { id: number; property_name: string; property_address: string };
type TypeOption = { id: number; system_name: string; system_lable: string };

type ExpenseRow = {
  taxable: boolean;
  expense_date: string;
  description: string;
  amount: string;
  paid_thru: string;
  used_at: string;
};

type CommissionFormState = {
  year: number;
  checklist_id: string;
  property_id: string;
  property: string;
  type: string;
  commissionable_price: string;
  percentage: string;
  commission_amount: string;
  commission_received: string;
  flat_fees_percent: string;
  flat_fees_amount: string;
  flat_fees_received: string;
  to_client_percent: string;
  to_client_amount: string;
  total_gifts2buyer: string;
  referral_bonus: string;
  to_agent_percent: string;
  to_agent_amount: string;
  balance_to_client: string;
  loan_officer: string;
  loan_amount_percent: string;
  loan_amount_value: string;
  final_agent_commission: string;
  google_review_client: boolean;
  google_review_spouse: boolean;
  zillow_review_client: boolean;
  zillow_review_spouse: boolean;
};

const emptyRow: ExpenseRow = {
  taxable: false,
  expense_date: "",
  description: "",
  amount: "",
  paid_thru: "",
  used_at: "",
};

function parseNum(value: string) {
  const cleaned = value.replace(/,/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

function formatNum(value: string) {
  const num = parseNum(value);
  if (!Number.isFinite(num)) return value;
  return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function CommissionEditor({ id }: { id?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const viewMode = searchParams.get("viewMode") === "true";
  const yearParam = Number(searchParams.get("year")) || new Date().getFullYear();
  const resolvedId = useMemo(() => {
    if (id) return id;
    const parts = pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    if (!last || last === "commissions" || last === "create") return undefined;
    return last;
  }, [id, pathname]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [settled, setSettled] = useState(false);
  const isReadOnly = viewMode || settled;
  const [years, setYears] = useState<number[]>([]);
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [types, setTypes] = useState<TypeOption[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRow[]>([emptyRow]);
  const [form, setForm] = useState<CommissionFormState>({
    year: yearParam,
    checklist_id: "",
    property_id: "",
    property: "",
    type: "",
    commissionable_price: "",
    percentage: "",
    commission_amount: "",
    commission_received: "",
    flat_fees_percent: "",
    flat_fees_amount: "",
    flat_fees_received: "",
    to_client_percent: "",
    to_client_amount: "",
    total_gifts2buyer: "",
    referral_bonus: "",
    to_agent_percent: "",
    to_agent_amount: "",
    balance_to_client: "",
    loan_officer: "",
    loan_amount_percent: "",
    loan_amount_value: "",
    final_agent_commission: "",
    google_review_client: false,
    google_review_spouse: false,
    zillow_review_client: false,
    zillow_review_spouse: false,
  });
  const yearOptions = useMemo(() => {
    const normalized = years
      .map((value) => Number(value))
      .filter((value) => Number.isFinite(value));
    const baseYear = Number.isFinite(form.year) ? form.year : yearParam;
    const list = Array.from(new Set([baseYear, ...normalized]));
    return list.sort((a, b) => b - a);
  }, [form.year, yearParam, years]);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const res = await fetch("/api/commissions/meta");
        if (!res.ok) throw new Error("Failed to load metadata");
        const payload = await res.json();
        setYears(payload.years || []);
        setChecklists(payload.checklists || []);
        setProperties(payload.properties || []);
        setTypes(payload.types || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load metadata");
      }
    };
    loadMeta();
  }, []);

  useEffect(() => {
    const loadCommission = async () => {
      if (!resolvedId) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/commissions/${resolvedId}`);
        if (!res.ok) throw new Error("Failed to load commission");
        const payload = await res.json();
        const record = Array.isArray(payload?.data) ? payload.data[0] : payload;
        if (!record) throw new Error("Commission not found");
        setForm({
          year: record.year || yearParam,
          checklist_id: record.checklist_id ? String(record.checklist_id) : "",
          property_id: record.property_id ? String(record.property_id) : "",
          property: record.property || "",
          type: record.type || "",
          commissionable_price: record.commissionable_price?.toString() || "",
          percentage: record.percentage?.toString() || "",
          commission_amount: record.commission_amount?.toString() || "",
          commission_received: record.commission_received?.toString() || "",
          flat_fees_percent: record.flat_fees_percent?.toString() || "",
          flat_fees_amount: record.flat_fees_amount?.toString() || "",
          flat_fees_received: record.flat_fees_received?.toString() || "",
          to_client_percent: record.to_client_percent?.toString() || "",
          to_client_amount: record.to_client_amount?.toString() || "",
          total_gifts2buyer: record.total_gifts2buyer?.toString() || "",
          referral_bonus: record.referral_bonus?.toString() || "",
          to_agent_percent: record.to_agent_percent?.toString() || "",
          to_agent_amount: record.to_agent_amount?.toString() || "",
          balance_to_client: record.balance_to_client?.toString() || "",
          loan_officer: record.loan_officer || "",
          loan_amount_percent: record.loan_amount_percent?.toString() || "",
          loan_amount_value: record.loan_amount_value?.toString() || "",
          final_agent_commission: record.final_agent_commission?.toString() || "",
          google_review_client: Boolean(record.google_review_client),
          google_review_spouse: Boolean(record.google_review_spouse),
          zillow_review_client: Boolean(record.zillow_review_client),
          zillow_review_spouse: Boolean(record.zillow_review_spouse),
        });
        setExpenses(
          record.expenses?.length
            ? record.expenses.map((exp: any) => ({
                taxable: Boolean(exp.taxable),
                expense_date: exp.expense_date ? exp.expense_date.slice(0, 10) : "",
                description: exp.description || "",
                amount: exp.amount?.toString() || "",
                paid_thru: exp.paid_thru || "",
                used_at: exp.used_at || "",
              }))
            : [emptyRow]
        );
        setSettled(Boolean(record.is_settled));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load commission");
      } finally {
        setLoading(false);
      }
    };
    loadCommission();
  }, [resolvedId, yearParam]);

  const totalGifts = useMemo(() => {
    const total = expenses.reduce((sum, row) => {
      const num = parseNum(row.amount);
      return Number.isFinite(num) ? sum + num : sum;
    }, 0);
    return total;
  }, [expenses]);

  useEffect(() => {
    if (Number.isFinite(totalGifts)) {
      setForm((prev) => ({
        ...prev,
        total_gifts2buyer: totalGifts.toFixed(2),
      }));
    }
  }, [totalGifts]);

  useEffect(() => {
    const commissionReceived = parseNum(form.commission_received);
    const flatFeesReceived = parseNum(form.flat_fees_received);
    const gifts = parseNum(form.total_gifts2buyer);
    const toClientAmount = parseNum(form.to_client_amount);

    const finalAgent =
      (Number.isFinite(commissionReceived) ? commissionReceived : 0) +
      (Number.isFinite(flatFeesReceived) ? flatFeesReceived : 0) -
      (Number.isFinite(gifts) ? gifts : 0);

    const balanceToClient =
      (Number.isFinite(toClientAmount) ? toClientAmount : 0) -
      (Number.isFinite(gifts) ? gifts : 0);

    setForm((prev) => ({
      ...prev,
      final_agent_commission: Number.isFinite(finalAgent)
        ? finalAgent.toFixed(2)
        : prev.final_agent_commission,
      balance_to_client: Number.isFinite(balanceToClient)
        ? balanceToClient.toFixed(2)
        : prev.balance_to_client,
    }));
  }, [form.commission_received, form.flat_fees_received, form.total_gifts2buyer, form.to_client_amount]);

  const recalcPair = (from: "percent" | "amount", percentKey: keyof CommissionFormState, amountKey: keyof CommissionFormState) => {
    const price = parseNum(form.commissionable_price);
    if (!Number.isFinite(price)) return;
    const percent = parseNum(form[percentKey] as string);
    const amount = parseNum(form[amountKey] as string);

    if (from === "percent" && Number.isFinite(percent)) {
      const nextAmount = (price * percent) / 100;
      setForm((prev) => ({ ...prev, [amountKey]: nextAmount.toFixed(2) } as CommissionFormState));
    }
    if (from === "amount" && Number.isFinite(amount) && price !== 0) {
      const nextPercent = (amount / price) * 100;
      setForm((prev) => ({ ...prev, [percentKey]: nextPercent.toFixed(2) } as CommissionFormState));
    }
  };

  const handleInput = (key: keyof CommissionFormState, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value } as CommissionFormState));
  };

  const handleExpenseChange = (index: number, key: keyof ExpenseRow, value: string | boolean) => {
    setExpenses((prev) =>
      prev.map((row, idx) =>
        idx === index ? { ...row, [key]: value } : row
      )
    );
  };

  const addExpenseRow = () => {
    setExpenses((prev) => [...prev, { ...emptyRow }]);
  };

  const deleteExpenseRow = (index: number) => {
    setExpenses((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async () => {
    if (viewMode) return;
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        total_gifts2buyer: form.total_gifts2buyer,
        expenses,
      };
      const res = await fetch(resolvedId ? `/api/commissions/${resolvedId}` : "/api/commissions", {
        method: resolvedId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Failed to save commission");
      }
      router.push("/commissions");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleSettleToggle = async () => {
    if (!resolvedId) return;
    try {
      const res = await fetch(`/api/commissions/${resolvedId}/settle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_settled: !settled }),
      });
      if (!res.ok) throw new Error("Failed");
      const payload = await res.json();
      setSettled(Boolean(payload.is_settled));
    } catch {
      setError("Could not update settle state. Please try again.");
    }
  };

  if (loading) {
    return <div className="text-muted">Loading...</div>;
  }

  return (
    <div className="card formCard">
      <div className="card-body">
        <div className="d-flex align-items-center mb-2 flex-wrap gap-2" style={{ gap: 12, padding: 0 }}>
          <div className="d-flex align-items-center gap-3 flex-grow-1">
            <h4 className="card-title mb-0">{resolvedId ? "Edit Commission Entry" : "Create Commission Entry"}</h4>
            <div
              className="flex-grow-1 text-center"
              style={{ minHeight: 34, display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <span
                id="settle-banner"
                className="text-success font-weight-bold"
                style={{ fontSize: 30, display: settled ? "inline-block" : "none" }}
              >
                {settled ? "SETTLED" : ""}
              </span>
            </div>
          </div>
          {resolvedId && (
            <button
              type="button"
              id="settle-toggle"
              className="customButton"
              style={{ minWidth: 120 }}
              onClick={handleSettleToggle}
              disabled={viewMode}
            >
              {settled ? "Unsettle" : "Settle"}
            </button>
          )}
        </div>
        {error && <div className="alert alert-danger">{error}</div>}
        <form
          className="form-horizontal commission-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isReadOnly) handleSubmit();
          }}
        >
          <div className="commission-wrapper">
            <div className="commission-left">
              <div className="row-3col">
                <div className="cell label">YEAR</div>
                <div className="cell input">
                  <select
                    id="year"
                    name="year"
                    className="form-control form-control-sm commission-year-select"
                    value={String(form.year)}
                    onChange={(e) => handleInput("year", Number(e.target.value))}
                    disabled={isReadOnly}
                  >
                    {yearOptions.map((value) => (
                      <option key={value} value={String(value)}>
                        {value}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="cell label">TRANSACTION</div>
                <div className="cell input">
                  <select
                    id="checklist_id"
                    name="checklist_id"
                    className="form-control form-control-sm"
                    value={form.checklist_id}
                    onChange={(e) => handleInput("checklist_id", e.target.value)}
                    disabled={isReadOnly}
                  >
                    <option value="">Select</option>
                    {checklists.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.checklist_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="cell label">PROPERTY</div>
                <div className="cell input">
                  <select
                    id="property"
                    name="property_id"
                    className="form-control form-control-sm"
                    value={form.property_id}
                    onChange={(e) => handleInput("property_id", e.target.value)}
                    disabled={isReadOnly}
                  >
                    <option value="">Select</option>
                    {properties.map((prop) => (
                      <option key={prop.id} value={prop.id}>
                        {prop.property_name || prop.property_address}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="row-3col no-border">
                <div className="cell label">COMMISSIONABLE PRICE</div>
                <div className="cell input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    id="commissionable_price"
                    name="commissionable_price"
                    value={form.commissionable_price}
                    onChange={(e) => handleInput("commissionable_price", e.target.value)}
                    onBlur={() => {
                      recalcPair("percent", "percentage", "commission_amount");
                      recalcPair("percent", "flat_fees_percent", "flat_fees_amount");
                      recalcPair("percent", "to_client_percent", "to_client_amount");
                      recalcPair("percent", "to_agent_percent", "to_agent_amount");
                      recalcPair("percent", "loan_amount_percent", "loan_amount_value");
                    }}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="cell label">COMMISSION (%)</div>
                <div className="cell input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    id="percentage"
                    name="percentage"
                    value={form.percentage}
                    onChange={(e) => handleInput("percentage", e.target.value)}
                    onBlur={() => recalcPair("percent", "percentage", "commission_amount")}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="cell label">COMMISSION ($)</div>
                <div className="cell input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    id="commission_amount"
                    name="commission_amount"
                    value={form.commission_amount}
                    onChange={(e) => handleInput("commission_amount", e.target.value)}
                    onBlur={() => recalcPair("amount", "percentage", "commission_amount")}
                    disabled={isReadOnly}
                  />
                </div>
              </div>

              <div className="row-3col">
                <div className="cell label">TYPE</div>
                <div className="cell input">
                  <select
                    name="type"
                    className="form-control form-control-sm"
                    value={form.type}
                    onChange={(e) => handleInput("type", e.target.value)}
                    disabled={isReadOnly}
                  >
                    <option value="">-- Select Type --</option>
                    {types.map((t) => (
                      <option key={t.id} value={t.system_name}>
                        {t.system_lable}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="cell label">FLAT FEES (%)</div>
                <div className="cell input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="flat_fees_percent"
                    id="flat_fees_percent"
                    value={form.flat_fees_percent}
                    onChange={(e) => handleInput("flat_fees_percent", e.target.value)}
                    onBlur={() => recalcPair("percent", "flat_fees_percent", "flat_fees_amount")}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="cell label">FLAT FEES ($)</div>
                <div className="cell input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="flat_fees_amount"
                    id="flat_fees_amount"
                    value={form.flat_fees_amount}
                    onChange={(e) => handleInput("flat_fees_amount", e.target.value)}
                    onBlur={() => recalcPair("amount", "flat_fees_percent", "flat_fees_amount")}
                    disabled={isReadOnly}
                  />
                </div>
              </div>

              <div className="row-3col reviews-row">
                <div className="cell label">GOOGLE</div>
                <div className="cell check-col">
                  <div className="checkbox-group">
                    <label className="checkbox-item">
                      <input
                        type="checkbox"
                        name="google_review_client"
                        checked={form.google_review_client}
                        onChange={(e) => handleInput("google_review_client", e.target.checked)}
                        disabled={isReadOnly}
                      />
                      <span>Client1</span>
                    </label>
                    <label className="checkbox-item">
                      <input
                        type="checkbox"
                        name="google_review_spouse"
                        checked={form.google_review_spouse}
                        onChange={(e) => handleInput("google_review_spouse", e.target.checked)}
                        disabled={isReadOnly}
                      />
                      <span>Client2</span>
                    </label>
                  </div>
                </div>
                <div className="cell label">TO CLIENT (%)</div>
                <div className="cell input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="to_client_percent"
                    id="to_client_percent"
                    value={form.to_client_percent}
                    onChange={(e) => handleInput("to_client_percent", e.target.value)}
                    onBlur={() => recalcPair("percent", "to_client_percent", "to_client_amount")}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="cell label">TO CLIENT ($)</div>
                <div className="cell input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="to_client_amount"
                    id="to_client_amount"
                    value={form.to_client_amount}
                    onChange={(e) => handleInput("to_client_amount", e.target.value)}
                    onBlur={() => recalcPair("amount", "to_client_percent", "to_client_amount")}
                    disabled={isReadOnly}
                  />
                </div>
              </div>

              <div className="row-3col reviews-row">
                <div className="cell label">ZILLOW</div>
                <div className="cell check-col">
                  <div className="checkbox-group">
                    <label className="checkbox-item">
                      <input
                        type="checkbox"
                        name="zillow_review_client"
                        checked={form.zillow_review_client}
                        onChange={(e) => handleInput("zillow_review_client", e.target.checked)}
                        disabled={isReadOnly}
                      />
                      <span>Client1</span>
                    </label>
                    <label className="checkbox-item">
                      <input
                        type="checkbox"
                        name="zillow_review_spouse"
                        checked={form.zillow_review_spouse}
                        onChange={(e) => handleInput("zillow_review_spouse", e.target.checked)}
                        disabled={isReadOnly}
                      />
                      <span>Client2</span>
                    </label>
                  </div>
                </div>
                <div className="cell label">TO AGENT(%)</div>
                <div className="cell input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="to_agent_percent"
                    id="to_agent_percent"
                    value={form.to_agent_percent}
                    onChange={(e) => handleInput("to_agent_percent", e.target.value)}
                    onBlur={() => recalcPair("percent", "to_agent_percent", "to_agent_amount")}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="cell label">TO AGENT ($)</div>
                <div className="cell input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="to_agent_amount"
                    id="to_agent_amount"
                    value={form.to_agent_amount}
                    onChange={(e) => handleInput("to_agent_amount", e.target.value)}
                    onBlur={() => recalcPair("amount", "to_agent_percent", "to_agent_amount")}
                    disabled={isReadOnly}
                  />
                </div>
              </div>

              <div className="row-3col">
                <div className="cell label">LOAN OFFICER</div>
                <div className="cell input">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="loan_officer"
                    value={form.loan_officer}
                    onChange={(e) => handleInput("loan_officer", e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="cell label">LOAN AMOUNT(%)</div>
                <div className="cell input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="loan_amount_percent"
                    id="loan_amount_percent"
                    value={form.loan_amount_percent}
                    onChange={(e) => handleInput("loan_amount_percent", e.target.value)}
                    onBlur={() => recalcPair("percent", "loan_amount_percent", "loan_amount_value")}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="cell label">LOAN AMOUNT ($)</div>
                <div className="cell input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="loan_amount_value"
                    id="loan_amount_value"
                    value={form.loan_amount_value}
                    onChange={(e) => handleInput("loan_amount_value", e.target.value)}
                    onBlur={() => recalcPair("amount", "loan_amount_percent", "loan_amount_value")}
                    disabled={isReadOnly}
                  />
                </div>
              </div>
            </div>

            <div className="commission-right">
              <div className="summary-title">SUMMARY SECTION:</div>
              <div className="summary-row">
                <div className="summary-label">COMMISSION RECEIVED FROM BROKER</div>
                <div className="summary-input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="commission_received"
                    id="commission_received"
                    value={form.commission_received}
                    onChange={(e) => handleInput("commission_received", e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>
              </div>
              <div className="summary-row">
                <div className="summary-label">FLAT FEES RECEIVED FROM BROKER</div>
                <div className="summary-input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="flat_fees_received"
                    id="flat_fees_received"
                    value={form.flat_fees_received}
                    onChange={(e) => handleInput("flat_fees_received", e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>
              </div>
              <div className="summary-row">
                <div className="summary-label">TOTAL GIFTS TO BUYER</div>
                <div className="summary-input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="total_gifts2buyer"
                    id="total_gifts2buyer"
                    value={form.total_gifts2buyer}
                    readOnly
                  />
                </div>
              </div>
              <div className="summary-row">
                <div className="summary-label">REFERRAL BONUS</div>
                <div className="summary-input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="referral_bonus"
                    id="referral_bonus"
                    value={form.referral_bonus}
                    onChange={(e) => handleInput("referral_bonus", e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>
              </div>
              <div className="summary-row">
                <div className="summary-label">BALANCE TO CLIENT</div>
                <div className="summary-input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="balance_to_client"
                    id="balance_to_client"
                    value={form.balance_to_client}
                    onChange={(e) => handleInput("balance_to_client", e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>
              </div>
              <div className="summary-row">
                <div className="summary-label">FINAL AGENT COMMISSION</div>
                <div className="summary-input">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm"
                    name="final_agent_commission"
                    id="final_agent_commission"
                    value={form.final_agent_commission}
                    onChange={(e) => handleInput("final_agent_commission", e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="expenses-table-wrapper">
            <table className="table table-bordered commission-expense-table">
              <thead>
                <tr>
                  <th className="text-center" style={{ width: 30 }}>TAXABLE</th>
                  <th className="text-center col-date">DATE</th>
                  <th className="text-center" style={{ minWidth: 180 }}>DESCRIPTION</th>
                  <th className="text-center" style={{ width: 160 }}>AMOUNT</th>
                  <th className="text-center" style={{ width: 120 }}>PAID THRU</th>
                  <th className="text-center" style={{ width: 100 }}>AT</th>
                  <th className="text-center" style={{ width: 60 }}>ACTION</th>
                </tr>
              </thead>
              <tbody id="expenses-body">
                {expenses.map((row, index) => (
                  <tr key={index}>
                    <td className="text-center">
                      <input
                        type="checkbox"
                        checked={row.taxable}
                        onChange={(e) => handleExpenseChange(index, "taxable", e.target.checked)}
                        disabled={isReadOnly}
                      />
                    </td>
                    <td className="col-date">
                      <input
                        type="date"
                        className="form-control form-control-sm"
                        value={row.expense_date}
                        onChange={(e) => handleExpenseChange(index, "expense_date", e.target.value)}
                        disabled={isReadOnly}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={row.description}
                        onChange={(e) => handleExpenseChange(index, "description", e.target.value)}
                        disabled={isReadOnly}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        inputMode="decimal"
                        className="form-control form-control-sm expense-amount"
                        value={row.amount}
                        onChange={(e) => handleExpenseChange(index, "amount", e.target.value)}
                        disabled={isReadOnly}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={row.paid_thru}
                        onChange={(e) => handleExpenseChange(index, "paid_thru", e.target.value)}
                        disabled={isReadOnly}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={row.used_at}
                        onChange={(e) => handleExpenseChange(index, "used_at", e.target.value)}
                        disabled={isReadOnly}
                      />
                    </td>
                    <td className="text-center">
                      <button
                        type="button"
                        className="btn btn-link text-danger p-0 expense-delete"
                        onClick={() => deleteExpenseRow(index)}
                        disabled={isReadOnly}
                      >
                        DELETE
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3} className="text-right font-weight-bold">TOTAL</td>
                  <td colSpan={4} id="expense-total" className="font-weight-bold">
                    {formatNum(form.total_gifts2buyer || "0")}
                  </td>
                </tr>
              </tfoot>
            </table>
            <button
              type="button"
              className="btn btn-block btn-light add-expense-row"
              onClick={addExpenseRow}
              disabled={isReadOnly}
            >
              ADD NEW ROW
            </button>
          </div>

          <div className="d-flex justify-content-end align-items-center gap-3 mt-3">
            <button
              type="submit"
              className={`customButton update-btn ${settled ? "btn-disabled" : ""}`}
              disabled={settled || saving || viewMode}
            >
              {saving ? "Saving..." : resolvedId ? "Update" : "Save"}
            </button>
            <Link
              href={`/commissions?year=${form.year}`}
              className="cancelButton"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

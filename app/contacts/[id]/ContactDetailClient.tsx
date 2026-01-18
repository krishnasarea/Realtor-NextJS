"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

const relationOptions = [
  { label: "Spouse", value: "spouse" },
  { label: "Father", value: "father" },
  { label: "Mother", value: "mother" },
  { label: "Husband", value: "husband" },
];

type RoleOption = { id: number; system_lable: string };

type ContactDetail = {
  id: number;
  role: string | null;
  relation: string | null;
  refered_by: string | null;
  source: string | null;
  first_name: string | null;
  middel_name: string | null;
  last_name: string | null;
  email: string | null;
  mobile: string | null;
  company: string | null;
  title: string | null;
  website: string | null;
  home: string | null;
  office: string | null;
  fax: string | null;
  boa: string | null;
  dob: string | null;
  anniversary: string | null;
  custom: string | null;
  address: string | null;
  rel_first_name: string | null;
  rel_middel_name: string | null;
  rel_last_name: string | null;
  rel_email: string | null;
  rel_mobile: string | null;
  custom_one: string | null;
  more_detail?: {
    price_range: string | null;
    type: string | null;
    beds: string | null;
    baths: string | null;
    age: string | null;
    urgency: string | null;
    notes: string | null;
    east: boolean;
    west: boolean;
    north: boolean;
    south: boolean;
  } | null;
};

function formatDate(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

type ContactDetailClientProps = {
  contact: ContactDetail | null;
  roles: RoleOption[];
  viewMode: boolean;
};

export default function ContactDetailClient({ contact, roles, viewMode }: ContactDetailClientProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const detail = useMemo(() => {
    if (!contact) return null;
    return {
      ...contact,
      dob: formatDate(contact.dob),
      anniversary: formatDate(contact.anniversary),
      more_detail: contact.more_detail || null,
    };
  }, [contact]);

  if (!detail) {
    return (
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">Contact Not Found</h4>
              <Link href="/contacts" className="cancelButton">
                Back to Contacts
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row">
        <form
          className="form-horizontal row w-100"
          method="POST"
          action="#"
          onSubmit={(event) => {
            event.preventDefault();
            if (viewMode || saving) return;
            setError("");
            const form = event.currentTarget;
            const data = new FormData(form);
            const payload = {
              role: String(data.get("role") || "").trim(),
              refered_by: String(data.get("refered_by") || "").trim(),
              source: String(data.get("source") || "").trim(),
              first_name: String(data.get("first_name") || "").trim(),
              middel_name: String(data.get("middel_name") || "").trim(),
              last_name: String(data.get("last_name") || "").trim(),
              email: String(data.get("email") || "").trim(),
              mobile: String(data.get("mobile") || "").trim(),
              company: String(data.get("company") || "").trim(),
              title: String(data.get("title") || "").trim(),
              website: String(data.get("website") || "").trim(),
              home: String(data.get("home") || "").trim(),
              office: String(data.get("office") || "").trim(),
              fax: String(data.get("fax") || "").trim(),
              dob: String(data.get("dob") || "").trim(),
              anniversary: String(data.get("anniversary") || "").trim(),
              custom: String(data.get("custom") || "").trim(),
              address: String(data.get("address") || "").trim(),
              relation: String(data.get("relation") || "").trim(),
              rel_first_name: String(data.get("rel_first_name") || "").trim(),
              rel_middel_name: String(data.get("rel_middel_name") || "").trim(),
              rel_last_name: String(data.get("rel_last_name") || "").trim(),
              rel_email: String(data.get("rel_email") || "").trim(),
              rel_mobile: String(data.get("rel_mobile") || "").trim(),
              custom_one: String(data.get("custom_one") || "").trim(),
              price_range: String(data.get("price_range") || "").trim(),
              type: String(data.get("type") || "").trim(),
              beds: String(data.get("beds") || "").trim(),
              baths: String(data.get("baths") || "").trim(),
              age: String(data.get("age") || "").trim(),
              urgency: String(data.get("urgency") || "").trim(),
              note: String(data.get("note") || "").trim(),
              east: Boolean(data.get("east")),
              west: Boolean(data.get("west")),
              north: Boolean(data.get("north")),
              south: Boolean(data.get("south")),
            };
            setSaving(true);
            fetch(`/api/contacts/${detail.id}`,
              {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
              }
            )
              .then(async (res) => {
                if (!res.ok) {
                  const response = await res.json().catch(() => ({}));
                  const message = response?.error || "Failed to save contact.";
                  throw new Error(message);
                }
                router.push("/contacts");
              })
              .catch((err) => {
                setError(err instanceof Error ? err.message : "Failed to save contact.");
              })
              .finally(() => {
                setSaving(false);
              });
          }}
        >
          <div className="col-lg-8 grid-margin stretch-card">
            <div className="card formCard">
              <div className="card-body">
                <h4 className="card-title">{viewMode ? "View Contact" : "Update Contact"}</h4>
                <div className="form-row">
                  <div className="form-group col-md-4" id="role-select">
                    <label htmlFor="role">Role <span className="text-danger">*</span></label>
                    <select
                      className="form-control"
                      style={{ padding: "8px 14px" }}
                      id="role"
                      name="role"
                      defaultValue={detail.role || ""}
                      required
                      disabled={viewMode}
                    >
                      <option value=""> Select Role </option>
                      {roles.map((option) => (
                        <option key={option.id} value={String(option.id)}>
                          {option.system_lable}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="refered_by">Refered By</label>
                    <input
                      type="text"
                      className="form-control"
                      id="refered_by"
                      name="refered_by"
                      placeholder="Refered By"
                      defaultValue={detail.refered_by || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="source">Source</label>
                    <input
                      type="text"
                      className="form-control"
                      id="source"
                      name="source"
                      placeholder="Source"
                      defaultValue={detail.source || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="first_name">First Name <span className="text-danger">*</span></label>
                    <input
                      type="text"
                      className="form-control"
                      id="first_name"
                      name="first_name"
                      placeholder="First Name"
                      defaultValue={detail.first_name || ""}
                      required
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="middel_name">Middle Name</label>
                    <input
                      type="text"
                      className="form-control"
                      id="middel_name"
                      name="middel_name"
                      placeholder="Middle Name"
                      defaultValue={detail.middel_name || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="last_name">Last name <span className="text-danger">*</span></label>
                    <input
                      type="text"
                      className="form-control"
                      id="last_name"
                      name="last_name"
                      placeholder="Last name"
                      defaultValue={detail.last_name || ""}
                      required
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-8">
                    <label htmlFor="email">Email address <span className="text-danger">*</span></label>
                    <input
                      type="email"
                      className="form-control"
                      id="email"
                      name="email"
                      placeholder="Email"
                      defaultValue={detail.email || ""}
                      required
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="mobile">Mobile</label>
                    <input
                      type="text"
                      className="form-control"
                      id="mobile"
                      name="mobile"
                      placeholder="Mobile"
                      defaultValue={detail.mobile || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="company">Company</label>
                    <input
                      type="text"
                      className="form-control"
                      id="company"
                      name="company"
                      placeholder="Company"
                      defaultValue={detail.company || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="title">Title</label>
                    <input
                      type="text"
                      className="form-control"
                      id="title"
                      name="title"
                      placeholder="Title"
                      defaultValue={detail.title || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="website">Website</label>
                    <input
                      type="text"
                      className="form-control"
                      id="website"
                      name="website"
                      placeholder="Website"
                      defaultValue={detail.website || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="home">Home</label>
                    <input
                      type="text"
                      className="form-control"
                      id="home"
                      name="home"
                      placeholder="Home"
                      defaultValue={detail.home || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="office">Office</label>
                    <input
                      type="text"
                      className="form-control"
                      id="office"
                      name="office"
                      placeholder="Office"
                      defaultValue={detail.office || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="fax">Fax</label>
                    <input
                      type="text"
                      className="form-control"
                      id="fax"
                      name="fax"
                      placeholder="Fax"
                      defaultValue={detail.fax || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="dob">Date of Birth (mm-dd-yyyy)</label>
                    <input
                      type="date"
                      className="form-control"
                      id="dob"
                      name="dob"
                      defaultValue={detail.dob || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="anniversary">Anniversary (mm-dd-yyyy)</label>
                    <input
                      type="date"
                      className="form-control"
                      id="anniversary"
                      name="anniversary"
                      defaultValue={detail.anniversary || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="custom">custom</label>
                    <input
                      type="text"
                      className="form-control"
                      id="custom"
                      name="custom"
                      placeholder="custom"
                      defaultValue={detail.custom || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="address">Address</label>
                    <textarea
                      className="form-control"
                      id="address"
                      name="address"
                      placeholder="Address"
                      defaultValue={detail.address || ""}
                      disabled={viewMode}
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-4 grid-margin stretch-card">
            <div className="card formCard">
              <div className="card-body">
                <h4 className="card-title">Relative</h4>
                <div className="form-row">
                  <div className="form-group col-md-12">
                    <label htmlFor="relation">Relation</label>
                    <select
                      className="form-control"
                      style={{ padding: "8px 14px" }}
                      id="relation"
                      name="relation"
                      defaultValue={detail.relation || ""}
                      disabled={viewMode}
                    >
                      <option value=""> Select Relation </option>
                      {relationOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="rel_first_name">First Name</label>
                    <input
                      type="text"
                      className="form-control"
                      id="rel_first_name"
                      name="rel_first_name"
                      placeholder="First Name"
                      defaultValue={detail.rel_first_name || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="rel_middel_name">Middle Name</label>
                    <input
                      type="text"
                      className="form-control"
                      id="rel_middel_name"
                      name="rel_middel_name"
                      placeholder="Middle Name"
                      defaultValue={detail.rel_middel_name || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="rel_last_name">Last name</label>
                    <input
                      type="text"
                      className="form-control"
                      id="rel_last_name"
                      name="rel_last_name"
                      placeholder="Last name"
                      defaultValue={detail.rel_last_name || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="rel_email">Email address</label>
                    <input
                      type="email"
                      className="form-control"
                      id="rel_email"
                      name="rel_email"
                      placeholder="Email address"
                      defaultValue={detail.rel_email || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="rel_mobile">Mobile</label>
                    <input
                      type="text"
                      className="form-control"
                      id="rel_mobile"
                      name="rel_mobile"
                      placeholder="Mobile"
                      defaultValue={detail.rel_mobile || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="custom_one">Custom Field 1</label>
                    <input
                      type="text"
                      className="form-control"
                      id="custom_one"
                      name="custom_one"
                      placeholder="Custom Field 1"
                      defaultValue={detail.custom_one || ""}
                      disabled={viewMode}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-12 grid-margin stretch-card">
            <div className="card formCard">
              <div className="card-body">
                <h4 className="card-title">More Details</h4>
                <div className="form-row">
                  <div className="form-group col-md-2">
                    <label htmlFor="price_range">Price Range</label>
                    <input
                      type="text"
                      className="form-control"
                      id="price_range"
                      name="price_range"
                      defaultValue={detail.more_detail?.price_range || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-2">
                    <label htmlFor="type">Type</label>
                    <input
                      type="text"
                      className="form-control"
                      id="type"
                      name="type"
                      defaultValue={detail.more_detail?.type || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-2">
                    <label htmlFor="beds">Beds</label>
                    <input
                      type="text"
                      className="form-control"
                      id="beds"
                      name="beds"
                      defaultValue={detail.more_detail?.beds || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-2">
                    <label htmlFor="baths">Baths</label>
                    <input
                      type="text"
                      className="form-control"
                      id="baths"
                      name="baths"
                      defaultValue={detail.more_detail?.baths || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-2">
                    <label htmlFor="age">Age</label>
                    <input
                      type="text"
                      className="form-control"
                      id="age"
                      name="age"
                      defaultValue={detail.more_detail?.age || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-2">
                    <label htmlFor="urgency">Urgency</label>
                    <input
                      type="text"
                      className="form-control"
                      id="urgency"
                      name="urgency"
                      defaultValue={detail.more_detail?.urgency || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-4">
                    <label>Vastu : </label>
                    <input
                      name="east"
                      value="e"
                      type="checkbox"
                      id="e"
                      style={{ display: "none" }}
                      defaultChecked={Boolean(detail.more_detail?.east)}
                      disabled={viewMode}
                    />
                    <label className="chk-lable" id="el" htmlFor="e">
                      E
                    </label>
                    <input
                      name="west"
                      value="w"
                      type="checkbox"
                      id="w"
                      style={{ display: "none" }}
                      defaultChecked={Boolean(detail.more_detail?.west)}
                      disabled={viewMode}
                    />
                    <label className="chk-lable" id="wl" htmlFor="w">
                      W
                    </label>
                    <input
                      name="north"
                      value="n"
                      type="checkbox"
                      id="n"
                      style={{ display: "none" }}
                      defaultChecked={Boolean(detail.more_detail?.north)}
                      disabled={viewMode}
                    />
                    <label className="chk-lable" id="nl" htmlFor="n">
                      N
                    </label>
                    <input
                      name="south"
                      value="s"
                      type="checkbox"
                      id="s"
                      style={{ display: "none" }}
                      defaultChecked={Boolean(detail.more_detail?.south)}
                      disabled={viewMode}
                    />
                    <label className="chk-lable" id="sl" htmlFor="s">
                      S
                    </label>
                  </div>
                  <div className="form-group col-md-8">
                    <label htmlFor="note">Note</label>
                    <textarea
                      className="form-control"
                      id="note"
                      name="note"
                      defaultValue={detail.more_detail?.notes || ""}
                      disabled={viewMode}
                    ></textarea>
                  </div>
                </div>
                <div className="d-flex justify-content-end align-items-center gap-3">
                  {!viewMode && (
                    <button type="submit" className="customButton" disabled={saving}>
                      {saving ? "Saving..." : "Save"}
                    </button>
                  )}
                  <Link href="/contacts" className="cancelButton">
                    Cancel
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}

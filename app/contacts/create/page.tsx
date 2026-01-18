"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const relationOptions = [
  { label: "Spouse", value: "spouse" },
  { label: "Father", value: "father" },
  { label: "Mother", value: "mother" },
  { label: "Husband", value: "husband" },
];

type RoleOption = { id: number; system_lable: string };

export default function ContactCreatePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [roles, setRoles] = useState<RoleOption[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchRoles = async () => {
      try {
        const res = await fetch("/api/admin/roles?per_page=100&sort_by=sort_order&order=asc", {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const payload = await res.json();
        setRoles(Array.isArray(payload.data) ? payload.data : []);
      } catch {
        setRoles([]);
      }
    };
    fetchRoles();
    return () => controller.abort();
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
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
    setSubmitting(true);
    fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        if (!res.ok) {
          const response = await res.json().catch(() => ({}));
          const message = response?.error || `Failed to save (status ${res.status}).`;
          throw new Error(message);
        }
        router.push("/contacts");
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to save.");
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row">
        <form className="form-horizontal row w-100" method="POST" action="#" onSubmit={handleSubmit}>
          <div className="col-lg-8 grid-margin stretch-card">
            <div className="card formCard">
              <div className="card-body">
                <h4 className="card-title">Create Contact</h4>
                <div className="form-row">
                  <div className="form-group col-md-4" id="role-select">
                    <label htmlFor="role">Role <span className="text-danger">*</span></label>
                    <select
                      className="form-control"
                      style={{ padding: "8px 14px" }}
                      id="role"
                      name="role"
                      defaultValue=""
                      required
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
                    <input type="text" className="form-control" id="refered_by" name="refered_by" placeholder="Refered By" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="source">Source</label>
                    <input type="text" className="form-control" id="source" name="source" placeholder="Source" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="first_name">First Name <span className="text-danger">*</span></label>
                    <input type="text" className="form-control" id="first_name" name="first_name" placeholder="First Name" required />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="middel_name">Middle Name</label>
                    <input type="text" className="form-control" id="middel_name" name="middel_name" placeholder="Middle Name" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="last_name">Last Name <span className="text-danger">*</span></label>
                    <input type="text" className="form-control" id="last_name" name="last_name" placeholder="Last Name" required />
                  </div>
                  <div className="form-group col-md-8">
                    <label htmlFor="email">Email <span className="text-danger">*</span></label>
                    <input type="email" className="form-control" id="email" name="email" placeholder="Email" required />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="mobile">Mobile</label>
                    <input type="text" className="form-control" id="mobile" name="mobile" placeholder="Mobile" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="company">Company</label>
                    <input type="text" className="form-control" id="company" name="company" placeholder="Company" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="title">Title</label>
                    <input type="text" className="form-control" id="title" name="title" placeholder="Title" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="website">Website</label>
                    <input type="text" className="form-control" id="website" name="website" placeholder="Website" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="home">Home</label>
                    <input type="text" className="form-control" id="home" name="home" placeholder="Home" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="office">Office</label>
                    <input type="text" className="form-control" id="office" name="office" placeholder="Office" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="fax">Fax</label>
                    <input type="text" className="form-control" id="fax" name="fax" placeholder="Fax" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="dob">Date of Birth (mm-dd-yyyy)</label>
                    <input type="date" className="form-control" id="dob" name="dob" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="anniversary">Anniversary (mm-dd-yyyy)</label>
                    <input type="date" className="form-control" id="anniversary" name="anniversary" />
                  </div>
                  <div className="form-group col-md-4">
                    <label htmlFor="custom">Custom</label>
                    <input type="text" className="form-control" id="custom" name="custom" placeholder="Custom" />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="address">Address</label>
                    <textarea className="form-control" id="address" name="address" placeholder="Address"></textarea>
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
                      defaultValue=""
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
                    <input type="text" className="form-control" id="rel_first_name" name="rel_first_name" placeholder="First Name" />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="rel_middel_name">Middle Name</label>
                    <input type="text" className="form-control" id="rel_middel_name" name="rel_middel_name" placeholder="Middle Name" />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="rel_last_name">Last Name</label>
                    <input type="text" className="form-control" id="rel_last_name" name="rel_last_name" placeholder="Last Name" />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="rel_email">Email</label>
                    <input type="email" className="form-control" id="rel_email" name="rel_email" placeholder="Email" />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="rel_mobile">Mobile</label>
                    <input type="text" className="form-control" id="rel_mobile" name="rel_mobile" placeholder="Mobile" />
                  </div>
                  <div className="form-group col-md-12">
                    <label htmlFor="custom_one">Custom Field 1</label>
                    <input type="text" className="form-control" id="custom_one" name="custom_one" placeholder="Custom Field 1" />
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
                    <input type="text" className="form-control" id="price_range" name="price_range" />
                  </div>
                  <div className="form-group col-md-2">
                    <label htmlFor="type">Type</label>
                    <input type="text" className="form-control" id="type" name="type" />
                  </div>
                  <div className="form-group col-md-2">
                    <label htmlFor="beds">Beds</label>
                    <input type="text" className="form-control" id="beds" name="beds" />
                  </div>
                  <div className="form-group col-md-2">
                    <label htmlFor="baths">Baths</label>
                    <input type="text" className="form-control" id="baths" name="baths" />
                  </div>
                  <div className="form-group col-md-2">
                    <label htmlFor="age">Age</label>
                    <input type="text" className="form-control" id="age" name="age" />
                  </div>
                  <div className="form-group col-md-2">
                    <label htmlFor="urgency">Urgency</label>
                    <input type="text" className="form-control" id="urgency" name="urgency" />
                  </div>
                  <div className="form-group col-md-4">
                    <label>Vastu : </label>
                    <input name="east" value="e" type="checkbox" id="e" style={{ display: "none" }} />
                    <label className="chk-lable" id="el" htmlFor="e">E</label>
                    <input name="west" value="w" type="checkbox" id="w" style={{ display: "none" }} />
                    <label className="chk-lable" id="wl" htmlFor="w">W</label>
                    <input name="north" value="n" type="checkbox" id="n" style={{ display: "none" }} />
                    <label className="chk-lable" id="nl" htmlFor="n">N</label>
                    <input name="south" value="s" type="checkbox" id="s" style={{ display: "none" }} />
                    <label className="chk-lable" id="sl" htmlFor="s">S</label>
                  </div>
                  <div className="form-group col-md-8">
                    <label htmlFor="note">Note</label>
                    <textarea className="form-control" id="note" name="note"></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-end align-items-center gap-3 w-100">
            <button type="submit" className="customButton" disabled={submitting}>
              {submitting ? "Saving..." : "Save"}
            </button>
            <Link href="/contacts" className="cancelButton">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}

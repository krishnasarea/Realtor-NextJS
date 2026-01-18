"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import BladewindInput from "../../../components/BladewindInput";

type VendorDetail = {
  id: number;
  name: string;
  service: string | null;
  email: string | null;
  phone: string | null;
};

type VendorDetailClientProps = {
  vendor: VendorDetail | null;
  viewMode: boolean;
};

export default function VendorDetailClient({ vendor, viewMode }: VendorDetailClientProps) {
  const router = useRouter();

  if (!vendor) {
    return (
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">Vendor Not Found</h4>
              <Link href="/vendors" className="cancelButton">
                Back to Vendors
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">{viewMode ? "View Vendor" : "Update Vendor"}</h4>
              <form
                key={vendor.id}
                className="form-horizontal"
                action="#"
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  const data = new FormData(form);
                  const name = String(data.get("name") || "").trim();
                  const service = String(data.get("service") || "").trim();
                  const email = String(data.get("email") || "").trim();
                  const phone = String(data.get("phone") || "").trim();
                  if (!name) return;
                  fetch(`/api/vendors/${vendor.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, service, email, phone }),
                  })
                    .then((res) => {
                      if (!res.ok) throw new Error("Failed");
                      router.push("/vendors");
                    })
                    .catch(() => undefined);
                }}
              >
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput
                      id="name"
                      name="name"
                      label="Vendor Name"
                      value={vendor.name}
                      required
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput
                      id="service"
                      name="service"
                      label="Service"
                      value={vendor.service || ""}
                      disabled={viewMode}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput
                      id="email"
                      name="email"
                      label="Email"
                      value={vendor.email || ""}
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput
                      id="phone"
                      name="phone"
                      label="Phone"
                      value={vendor.phone || ""}
                      disabled={viewMode}
                    />
                  </div>
                </div>
                <div className="d-flex justify-content-end align-items-center gap-3">
                  {!viewMode && (
                    <button type="submit" className="customButton">
                      Submit
                    </button>
                  )}
                  <Link href="/vendors" className="cancelButton">
                    Cancel
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

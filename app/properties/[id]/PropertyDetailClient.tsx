"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import BladewindInput from "../../../components/BladewindInput";

type PropertyDetail = {
  id: number;
  property_name: string;
  property_address: string;
};

type PropertyDetailClientProps = {
  property: PropertyDetail | null;
  viewMode: boolean;
};

export default function PropertyDetailClient({ property, viewMode }: PropertyDetailClientProps) {
  const router = useRouter();

  if (!property) {
    return (
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">Property Not Found</h4>
              <Link href="/properties" className="cancelButton">
                Back to Properties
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
              <h4 className="card-title">
                {viewMode ? "View Property" : "Update Property"}
              </h4>
              <form
                key={property.id}
                className="form-horizontal"
                action="#"
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  const data = new FormData(form);
                  const propertyName = String(data.get("property_name") || "").trim();
                  const propertyAddress = String(data.get("property_address") || "").trim();
                  if (!propertyName || !propertyAddress) return;
                  fetch(`/api/properties/${property.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      property_name: propertyName,
                      property_address: propertyAddress,
                    }),
                  })
                    .then((res) => {
                      if (!res.ok) throw new Error("Failed");
                      router.push("/properties");
                    })
                    .catch(() => undefined);
                }}
              >
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput
                      id="property_name"
                      name="property_name"
                      label="Property Name"
                      value={property.property_name}
                      required
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput
                      id="property_address"
                      name="property_address"
                      label="Property Address"
                      value={property.property_address}
                      required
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
                  <Link href="/properties" className="cancelButton">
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

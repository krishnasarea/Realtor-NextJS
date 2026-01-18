"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import BladewindInput from "../../../components/BladewindInput";

type ToolDetail = {
  id: number;
  name: string;
  status: string;
};

const statusOptions = ["available", "in_use", "maintenance"];

type ToolDetailClientProps = {
  tool: ToolDetail | null;
  viewMode: boolean;
};

export default function ToolDetailClient({ tool, viewMode }: ToolDetailClientProps) {
  const router = useRouter();

  if (!tool) {
    return (
      <div className="row">
        <div className="col-lg-12 grid-margin stretch-card">
          <div className="card formCard">
            <div className="card-body">
              <h4 className="card-title">Tool Not Found</h4>
              <Link href="/tools" className="cancelButton">
                Back to Tools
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
              <h4 className="card-title">{viewMode ? "View Tool" : "Update Tool"}</h4>
              <form
                key={tool.id}
                className="form-horizontal"
                action="#"
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  const data = new FormData(form);
                  const name = String(data.get("name") || "").trim();
                  const status = String(data.get("status") || "").trim();
                  if (!name) return;
                  fetch(`/api/tools/${tool.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, status }),
                  })
                    .then((res) => {
                      if (!res.ok) throw new Error("Failed");
                      router.push("/tools");
                    })
                    .catch(() => undefined);
                }}
              >
                <div className="form-row">
                  <div className="form-group col-md-6 fsize-10">
                    <BladewindInput
                      id="name"
                      name="name"
                      label="Tool Name"
                      value={tool.name}
                      required
                      disabled={viewMode}
                    />
                  </div>
                  <div className="form-group col-md-6 fsize-10">
                    <label className="control-label" htmlFor="status">
                      Status
                    </label>
                    <select
                      id="status"
                      name="status"
                      className="form-control"
                      defaultValue={tool.status}
                      disabled={viewMode}
                    >
                      {statusOptions.map((option) => (
                        <option key={option} value={option}>
                          {option.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="d-flex justify-content-end align-items-center gap-3">
                  {!viewMode && (
                    <button type="submit" className="customButton">
                      Submit
                    </button>
                  )}
                  <Link href="/tools" className="cancelButton">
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

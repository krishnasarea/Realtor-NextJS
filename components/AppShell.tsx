"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "mdi mdi-television" },
  { href: "/contacts", label: "Contacts", icon: "mdi mdi-account-circle-outline" },
  { href: "/properties", label: "Properties", icon: "mdi mdi-home" },
  { href: "/transactions", label: "Transactions", icon: "mdi mdi-bank-transfer" },
  { href: "/commissions", label: "Commission", icon: "mdi mdi-cash-usd" },
  { href: "/tools", label: "Tools Tracking", icon: "mdi mdi-toolbox-outline" },
  { href: "/vendors", label: "Vendors", icon: "mdi mdi-store" },
  { href: "/admin", label: "Admin", icon: "mdi mdi-chart-line" },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/dashboard") {
    return pathname === "/" || pathname === "/dashboard";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navState = useMemo(
    () =>
      navItems.map((item) => ({
        ...item,
        active: isActivePath(pathname, item.href),
      })),
    [pathname]
  );

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.innerWidth < 992) return;
    const stored = window.localStorage.getItem("sidebar_collapsed");
    if (stored === "1") {
      setSidebarCollapsed(true);
    } else if (stored === "0") {
      setSidebarCollapsed(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.innerWidth >= 992) {
      window.localStorage.setItem(
        "sidebar_collapsed",
        sidebarCollapsed ? "1" : "0"
      );
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.classList.toggle("sidebar-icon-only", sidebarCollapsed);
    document.body.classList.toggle("sidebar-open", mobileOpen);
  }, [sidebarCollapsed, mobileOpen]);

  return (
    <>
      <div className="container-scroller">
        <nav className="navbar default-layout col-lg-12 col-12 p-0 fixed-top d-flex flex-row">
          <div className="text-center navbar-brand-wrapper d-flex align-items-top justify-content-center">
            <Link className="navbar-brand brand-logo" href="/dashboard">
              <img src="/assets/images/realtor_logo.png" alt="logo" />
            </Link>
            <Link className="navbar-brand brand-logo-mini" href="/dashboard">
              <img src="/assets/images/collapse_logo.png" alt="logo" />
            </Link>
          </div>
          <div className="navbar-menu-wrapper d-flex align-items-center justify-content-between row">
            <button
              className="navbar-toggler navbar-toggler align-self-center"
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              data-toggle="minimize"
              aria-label="Toggle sidebar"
            >
              <span className="mdi mdi-menu"></span>
            </button>
            <div>
              <ul className="navbar-nav navbar-nav-left header-links">
                <li className="nav-item dropdown d-none d-xl-inline-block">
                  <a
                    className="nav-link dropdown-toggle"
                    id="UserDropdown"
                    href="#"
                    data-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <span className="profile-text d-none d-md-inline-flex">
                      Demo User
                    </span>
                    <img
                      className="img-xs rounded-circle"
                      src="/assets/images/faces/face8.jpg"
                      alt="Profile"
                    />
                  </a>
                  <div
                    className="dropdown-menu dropdown-menu-right navbar-dropdown"
                    aria-labelledby="UserDropdown"
                  >
                    <a className="dropdown-item" href="#">
                      Sign Out
                    </a>
                  </div>
                </li>
              </ul>
            </div>
            <button
              className="navbar-toggler navbar-toggler-right d-lg-none align-self-center"
              type="button"
              id="mobile-menu-toggle"
              aria-label="Toggle navigation"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              <span className="mdi mdi-menu icon-menu"></span>
            </button>
          </div>
        </nav>

        <div className="container-fluid page-body-wrapper">
          <nav
            className={`sidebar sidebar-offcanvas dynamic-active-class-disabled ${
              mobileOpen ? "active" : ""
            }`}
            id="sidebar"
          >
            <ul className="nav">
              {navState.map((item) => (
                <li
                  key={item.href}
                  className={`nav-item ${item.active ? "active" : ""}`}
                >
                  <Link
                    className="nav-link"
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                  >
                    <i className={`menu-icon ${item.icon}`}></i>
                    <span className="menu-title">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="main-panel">
            <div className="content-wrapper">{children}</div>
            <footer className="footer">
              <div className="container-fluid clearfix">
                <span className="text-muted d-block text-center text-sm-left d-sm-inline-block">
                  Copyright © KrishnaChinnam
                </span>
              </div>
            </footer>
          </div>
        </div>
      </div>
      <div
        className={`sidebar-mobile-overlay ${mobileOpen ? "show" : ""}`}
        id="sidebar-mobile-overlay"
        onClick={() => setMobileOpen(false)}
      ></div>
    </>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import AppShell from "../components/AppShell";

export const metadata: Metadata = {
  title: "Krishna Area",
  description: "Realtor management dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="_token" content="mock-token" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => { try { const stored = localStorage.getItem('sidebar_collapsed'); if (stored === '1' && window.innerWidth >= 992) { document.body.classList.add('sidebar-icon-only'); } else if (stored === '0' && window.innerWidth >= 992) { document.body.classList.remove('sidebar-icon-only'); } } catch (e) {} })();`,
          }}
        />
        <link rel="icon" type="image/png" href="/assets/images/browser-tab.png" />
        <link rel="stylesheet" href="/assets/plugins/@mdi/font/css/materialdesignicons.min.css" />
        <link
          rel="stylesheet"
          href="/assets/plugins/perfect-scrollbar/perfect-scrollbar.css"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css"
        />
        <link rel="stylesheet" href="/vendor/bladewind/css/animate.min.css" />
        <link rel="stylesheet" href="/vendor/bladewind/css/bladewind-ui.min.css" />
        <link rel="stylesheet" href="/css/app.css" />
        <link rel="stylesheet" href="/css/next-overrides.css" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css"
        />
      </head>
      <body data-base-url="/">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}

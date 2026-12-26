"use client";

import React from "react";
import { usePathname } from "next/navigation";

export default function LayoutChrome({
  header,
  footer,
  chatWidget,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  chatWidget: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const hideChrome =
    pathname?.startsWith("/purchase-order") ||
    pathname?.startsWith("/workspace") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/tools/firestudio") ||
    pathname?.startsWith("/tools/fire-3d-simulator") ||
    pathname?.startsWith("/map") ||
    pathname?.startsWith("/sgeboard");

  if (hideChrome) {
    return <>{children}</>;
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <div className="page" suppressHydrationWarning>
        {header}
        {children}
        {footer}
      </div>
      {chatWidget}
    </>
  );
}

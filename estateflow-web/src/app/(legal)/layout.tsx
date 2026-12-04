import type { ReactNode } from "react";

import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="public-page">
      <SiteHeader />
      <main id="main-content" className="legal-public-content">{children}</main>
      <SiteFooter />
    </div>
  );
}

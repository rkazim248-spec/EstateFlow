import type { ReactNode } from "react";
import Link from "next/link";

import { EstateFlowLogo } from "@/components/brand/estateflow-logo";

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="public-page">
      <header className="public-nav"><div className="landing-container public-nav-inner"><EstateFlowLogo variant="full" height={36} href="/" tone="dark" /><nav className="public-nav-links"><Link href="/features">Features</Link><Link href="/workspace">Workspace</Link><Link href="/downloads">Downloads</Link><Link href="/contact">Contact</Link></nav><Link href="/login" className="landing-button landing-button-small">Open web app</Link></div></header>
      <main className="legal-public-content">{children}</main>
      <footer className="public-footer"><div className="landing-container public-footer-inner"><div><EstateFlowLogo variant="full" height={32} href="/" tone="dark" /><p>Find <span>•</span> Manage <span>•</span> Grow</p></div><div className="public-footer-links"><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/login">Sign in</Link></div></div></footer>
    </div>
  );
}

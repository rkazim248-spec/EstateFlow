"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { motion } from "motion/react";

import { EstateFlowLogo } from "@/components/brand/estateflow-logo";
import { useAuth } from "@/lib/auth";

const links = [
  { href: "/features", label: "Features" },
  { href: "/workspace", label: "Workspace" },
  { href: "/downloads", label: "Downloads" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const appHref = user ? "/dashboard" : "/signup";
  const appLabel = user ? "Open workspace" : "Create account";

  return (
    <>
      <a className="ef-site-skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="ef-site-header">
        <div className="ef-site-header-inner">
          <EstateFlowLogo variant="full" height={34} href="/" tone="dark" />

          <nav className="ef-site-nav" aria-label="Primary navigation">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="ef-site-header-actions">
            <Link className="ef-site-signin" href="/login">
              Sign in
            </Link>
            <Link className="ef-site-action" href={appHref}>
              {appLabel}
              <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </div>

          <button
            className="ef-site-menu-button"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {menuOpen && (
          <motion.div
            className="ef-site-mobile-panel"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
          >
            <nav aria-label="Mobile navigation">
              {links.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                  <ArrowRight aria-hidden="true" size={14} />
                </Link>
              ))}
            </nav>
            <div className="ef-site-mobile-actions">
              <Link href="/login" onClick={() => setMenuOpen(false)}>
                Sign in
              </Link>
              <Link href={appHref} onClick={() => setMenuOpen(false)}>
                {appLabel}
                <ArrowRight aria-hidden="true" size={14} />
              </Link>
            </div>
          </motion.div>
        )}
      </header>
    </>
  );
}

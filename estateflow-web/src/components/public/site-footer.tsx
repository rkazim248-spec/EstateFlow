import Link from "next/link";

import { EstateFlowLogo } from "@/components/brand/estateflow-logo";

const linkGroups = [
  {
    title: "Product",
    links: [
      { href: "/features", label: "Features" },
      { href: "/workspace", label: "Workspace" },
      { href: "/downloads", label: "Downloads" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/login", label: "Sign in" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="ef-site-footer">
      <div className="ef-site-footer-inner">
        <div className="ef-site-footer-grid">
          <div>
            <EstateFlowLogo variant="full" height={32} href="/" tone="dark" />
            <p className="ef-site-footer-description">
              Property and client management for Pakistani real estate. Find,
              manage, and grow on one shared record.
            </p>
            <p className="ef-site-footer-tagline">Find · Manage · Grow</p>
          </div>

          {linkGroups.map((group) => (
            <div key={group.title}>
              <p className="ef-site-footer-label">{group.title}</p>
              <nav aria-label={`${group.title} links`}>
                {group.links.map(({ href, label }) => (
                  <Link key={href} href={href}>
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
          ))}
        </div>

        <div className="ef-site-footer-bottom">
          <span>© {new Date().getFullYear()} EstateFlow. All rights reserved.</span>
          <span>Built for property desks in Pakistan.</span>
        </div>
      </div>
    </footer>
  );
}

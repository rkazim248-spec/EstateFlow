"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Database,
  Download,
  Layers,
  LockKeyhole,
  Menu,
  Monitor,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";

import { EstateFlowLogo } from "@/components/brand/estateflow-logo";
import { MatchExplorer } from "@/components/landing/match-explorer";
import { WorkspaceShowcase } from "@/components/landing/workspace-showcase";
import { useAuth } from "@/lib/auth";

const NAV_LINKS = [
  { href: "#matching", label: "Matching" },
  { href: "#architecture", label: "Architecture" },
  { href: "#workspace", label: "Workspace" },
  { href: "/downloads", label: "Downloads" },
] as const;

const AREA_UNITS = ["Marla", "Kanal", "Sqft", "Sqyd", "Acre"] as const;
const PRICE_UNITS = ["Thousand", "Lakh", "Crore"] as const;

const FAQS = [
  {
    q: "What makes EstateFlow different from a spreadsheet or a generic CRM?",
    a: "Every property and client record supports Pakistani area units (Marla, Kanal, Sqft, Sqyd, Acre) and PKR denominations (Thousand Per Month, Lakh Per Month, Lakh, Crore), then normalizes values automatically for matching.",
  },
  {
    q: "How does property to client matching work?",
    a: "EstateFlow checks five recorded dimensions: purpose, property type, normalized PKR budget, location text, and bedroom requirements. It shows the exact reason and blocker for every result instead of hiding behind an opaque score.",
  },
  {
    q: "Do the web app, Android APK, and desktop builds stay in sync?",
    a: "Yes. The Next.js workspace and the Flutter Android and desktop applications read and write to the same Firebase Auth account and Cloud Firestore collections.",
  },
  {
    q: "What happens when I open a brand-new account?",
    a: "Nothing is pre-seeded with fake demo data. New workspaces start clean and show clear prompts to add your first listing or buyer record.",
  },
] as const;

const PIPELINE = ["New", "Contacted", "Negotiating", "Closed", "Lost"] as const;

const SURFACES = [
  {
    icon: Monitor,
    label: "Web workspace",
    detail: "Next.js App Router",
    href: "/workspace",
  },
  {
    icon: Smartphone,
    label: "Android app",
    detail: "Flutter APK",
    href: "/downloads",
  },
  {
    icon: Layers,
    label: "Desktop builds",
    detail: "Windows and Linux",
    href: "/downloads",
  },
] as const;

const FOOTER_GROUPS = [
  {
    title: "Product",
    links: [
      { href: "/features", label: "Features" },
      { href: "/workspace", label: "Workspace" },
      { href: "/downloads", label: "Downloads" },
      { href: "#matching", label: "Matching" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "#architecture", label: "Architecture" },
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

export function LandingShell() {
  const { user } = useAuth();
  const appHref = user ? "/dashboard" : "/login";
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="ef-landing min-h-[100dvh] selection:bg-[#0866F5] selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#0866F5] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>

        {/* Floating ledger navigation */}
        <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
          <div
            className={`mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 rounded-full border px-3 pl-4 transition-all duration-300 sm:pl-5 ${
              scrolled || menuOpen
                ? "border-[var(--ef-line-strong)] bg-[#0B0907]/90 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl"
                : "border-[var(--ef-line)] bg-[#0B0907]/55 backdrop-blur-md"
            }`}
          >
            <EstateFlowLogo variant="compact" height={30} href="/" tone="dark" />

            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-1 md:flex"
            >
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="rounded-full px-3.5 py-2 text-[13px] text-[var(--ef-muted)] transition-colors hover:bg-white/[0.04] hover:text-[var(--ef-ink)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/login"
                className="rounded-full px-3 py-2 text-[13px] font-medium text-[var(--ef-muted)] transition-colors hover:text-[var(--ef-ink)]"
              >
                Sign in
              </Link>
              <Link
                href={appHref}
                className="group inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0866F5] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#1E78FF]"
              >
                <span>Open workspace</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--ef-line-strong)] text-[var(--ef-ink)] md:hidden"
            >
              {menuOpen ? (
                <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
          </div>

          {menuOpen && (
            <div className="mx-auto mt-2 max-w-[1280px] rounded-2xl border border-[var(--ef-line-strong)] bg-[#100D0A] p-4 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] md:hidden">
              <nav aria-label="Mobile navigation" className="flex flex-col">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between border-b border-[var(--ef-line)] py-3 text-sm text-[var(--ef-ink-soft)] last:border-b-0 hover:text-white"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--ef-faint)]"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </nav>
              <div className="mt-4 flex items-center gap-2">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-[var(--ef-line-strong)] text-center text-sm font-medium text-[var(--ef-ink-soft)]"
                >
                  Sign in
                </Link>
                <Link
                  href={appHref}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[#0866F5] text-center text-sm font-semibold text-white"
                >
                  Open workspace
                </Link>
              </div>
            </div>
          )}
        </header>

        <main id="main-content">
          {/* Hero: a property record as the opening spread */}
          <section className="relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-14 sm:pt-36 sm:pb-20">
            <div
              aria-hidden="true"
              className="ef-warm-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_50%_35%,black,transparent_76%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-40 right-[-12%] h-[620px] w-[620px] rounded-full bg-[#0866F5]/10 blur-[150px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-[7%] hidden w-px bg-[var(--ef-line)] lg:block"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-[7%] hidden w-px bg-[var(--ef-line)] lg:block"
            />

            <div className="relative mx-auto grid w-full max-w-[1280px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 170, damping: 24 }}
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-px w-9 bg-[#0866F5]"
                  />
                  <p className="ef-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--ef-muted)]">
                    Property management / Pakistan
                  </p>
                </div>

                <h1 className="ef-display mt-6 text-[clamp(3rem,7.2vw,5.6rem)] leading-[0.9] text-[var(--ef-ink)]">
                  The whole
                  <br />
                  property desk,
                  <span className="block italic text-[var(--ef-accent-bright)]">
                    on one record.
                  </span>
                </h1>

                <p className="mt-6 max-w-[46ch] text-[15px] leading-relaxed text-[var(--ef-muted)] sm:text-base">
                  Marla and Kanal inventory, normalized PKR budgets, and matches
                  that explain themselves. One shared workspace across web,
                  desktop, and Android.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href={appHref}
                    className="group inline-flex h-12 items-center justify-center gap-3 whitespace-nowrap rounded-full bg-[#0866F5] px-6 text-sm font-semibold text-white shadow-[0_18px_40px_-18px_rgba(8,102,245,0.9)] transition-colors hover:bg-[#1E78FF]"
                  >
                    <span>Open workspace</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </Link>
                  <a
                    href="#matching"
                    className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full border border-[var(--ef-line-strong)] px-5 text-sm font-medium text-[var(--ef-ink-soft)] transition-colors hover:border-[var(--ef-ink)] hover:text-white"
                  >
                    See a live match
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 150,
                  damping: 24,
                  delay: 0.08,
                }}
                className="relative lg:pl-6"
              >
                <figure className="relative">
                  <div className="flex items-center justify-between border-b border-[var(--ef-line)] pb-3">
                    <span className="ef-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ef-muted)]">
                      Record 024 / DHA Phase 6
                    </span>
                    <span className="ef-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ef-accent-bright)]">
                      For sale
                    </span>
                  </div>

                  <div className="relative mt-3 overflow-hidden rounded-[14px] border border-[var(--ef-line-strong)]">
                    <img
                      src="/images/properties-preview.jpg"
                      alt="Modern two-story house with warm interior lighting at twilight"
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0907]/80 via-transparent to-[#0B0907]/15"
                    />

                    <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
                      <span className="rounded-full border border-white/20 bg-[#0B0907]/65 px-3 py-1.5 ef-mono text-[10px] text-white backdrop-blur-md">
                        PKR 4.25 Crore
                      </span>
                      <span className="rounded-full border border-white/20 bg-[#0B0907]/65 px-3 py-1.5 ef-mono text-[10px] text-white backdrop-blur-md">
                        1 Kanal
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#0B0907]/80 p-3 backdrop-blur-md sm:left-5 sm:right-auto sm:w-[268px]">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-9 w-9 place-items-center rounded-full border border-[#6EA0FF]/40 bg-[#0866F5]/15 text-[#8DB3FF]">
                          <Check
                            className="h-4 w-4"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </span>
                        <div>
                          <p className="ef-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ef-muted)]">
                            Client fit
                          </p>
                          <p className="text-xs font-medium text-white">
                            Tariq Mahmood
                          </p>
                        </div>
                      </div>
                      <span className="ef-mono text-sm text-[#8DB3FF]">5/5</span>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center gap-3">
                    <span className="ef-mono text-[9px] text-[var(--ef-faint)]">
                      0
                    </span>
                    <div className="ef-ruler flex-1" aria-hidden="true" />
                    <span className="ef-mono text-[9px] text-[var(--ef-faint)]">
                      1 Kanal
                    </span>
                  </div>

                  <figcaption className="mt-3 flex items-end justify-between gap-6 border-t border-[var(--ef-line)] pt-4">
                    <div>
                      <p className="ef-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ef-faint)]">
                        Corner designer house
                      </p>
                      <p className="ef-display mt-1 text-2xl text-[var(--ef-ink)] sm:text-3xl">
                        Street 14, Lahore
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="ef-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ef-faint)]">
                        Configuration
                      </p>
                      <p className="mt-1 ef-mono text-[11px] text-[var(--ef-ink-soft)]">
                        5 Bed D/D
                      </p>
                    </div>
                  </figcaption>
                </figure>
              </motion.div>
            </div>
          </section>

          {/* Native unit rail */}
          <section
            aria-label="Supported area and price units"
            className="border-y border-[var(--ef-line)] bg-[#0E0B09]"
          >
            <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="ef-mono text-[9px] font-medium uppercase tracking-[0.18em] text-[var(--ef-faint)]">
                  Native area
                </span>
                {AREA_UNITS.map((unit) => (
                  <span
                    key={unit}
                    className="flex items-center gap-2 ef-mono text-[11px] text-[var(--ef-ink-soft)]"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-[#0866F5]"
                    />
                    {unit}
                  </span>
                ))}
              </div>

              <div className="hidden h-4 w-px bg-[var(--ef-line)] lg:block" />

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="ef-mono text-[9px] font-medium uppercase tracking-[0.18em] text-[var(--ef-faint)]">
                  PKR
                </span>
                {PRICE_UNITS.map((unit) => (
                  <span
                    key={unit}
                    className="ef-mono text-[11px] text-[var(--ef-ink-soft)]"
                  >
                    {unit}
                  </span>
                ))}
              </div>

              <p className="ef-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ef-faint)] lg:text-right">
                Normalized once. Read everywhere.
              </p>
            </div>
          </section>

          <MatchExplorer />

          {/* Architecture bento */}
          <section
            id="architecture"
            className="relative scroll-mt-24 overflow-hidden border-t border-[var(--ef-line)] bg-[#0B0907] py-20 sm:py-28"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-[7%] hidden w-px bg-[var(--ef-line)] lg:block"
            />
            <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
              <div className="max-w-[62ch]">
                <p className="ef-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--ef-accent-bright)]">
                  Architecture / the record
                </p>
                <h2 className="ef-display mt-4 text-4xl leading-[0.96] text-[var(--ef-ink)] sm:text-6xl">
                  Built around the record,
                  <span className="block italic text-[var(--ef-muted)]">
                    not the screen.
                  </span>
                </h2>
                <p className="mt-5 max-w-[54ch] text-[15px] leading-relaxed text-[var(--ef-muted)]">
                  Every module shares one schema across web, desktop, and Android,
                  so teams never re-enter inventory or guess a currency
                  conversion.
                </p>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-12">
                <motion.article
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: "spring", stiffness: 180, damping: 24 }}
                  className="ef-card relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-2xl border border-[var(--ef-line)] p-6 md:col-span-7 sm:p-8"
                >
                  <img
                    src="/images/dashboard-preview.jpg"
                    alt="Aerial view of a residential neighbourhood at twilight"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50"
                    loading="lazy"
                    decoding="async"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0907] via-[#0B0907]/60 to-transparent"
                  />
                  <span className="ef-mono relative z-10 text-[10px] uppercase tracking-[0.18em] text-[#8DB3FF]">
                    01 / Unit intelligence
                  </span>
                  <h3 className="ef-display relative z-10 mt-3 max-w-[18ch] text-3xl leading-[0.98] text-white sm:text-4xl">
                    Marla, Kanal, and Crore, kept exact.
                  </h3>
                  <p className="relative z-10 mt-3 max-w-[48ch] text-sm leading-relaxed text-white/70">
                    Store the unit you were given. EstateFlow normalizes it for
                    matching without rewriting the original record.
                  </p>
                  <div className="relative z-10 mt-5 flex flex-wrap gap-2">
                    {["10 Marla", "1 Kanal", "1,200 Sqft", "PKR 4.25 Crore"].map(
                      (item) => (
                        <span
                          key={item}
                          className="rounded-full border border-white/15 bg-[#0B0907]/55 px-3 py-1.5 ef-mono text-[10px] text-white/80 backdrop-blur-md"
                        >
                          {item}
                        </span>
                      ),
                    )}
                  </div>
                </motion.article>

                <motion.article
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    type: "spring",
                    stiffness: 180,
                    damping: 24,
                    delay: 0.05,
                  }}
                  className="ef-card flex min-h-[300px] flex-col justify-between rounded-2xl border border-[var(--ef-line)] bg-[#14110D] p-6 md:col-span-5 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="ef-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ef-faint)]">
                      02 / Live state
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-[var(--ef-line)] text-[#8DB3FF]">
                      <Database
                        className="h-4 w-4"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <div className="pt-10">
                    <p className="ef-display text-6xl leading-none text-[var(--ef-ink)]">
                      0
                    </p>
                    <p className="mt-2 ef-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ef-faint)]">
                      synthetic records
                    </p>
                    <h3 className="ef-display mt-5 text-2xl text-[var(--ef-ink)]">
                      New accounts start empty.
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ef-muted)]">
                      Counts come from your Firestore snapshots. No placeholder
                      listings, no invented clients.
                    </p>
                  </div>
                </motion.article>

                <motion.article
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: "spring", stiffness: 180, damping: 24 }}
                  className="ef-card flex min-h-[260px] flex-col rounded-2xl border border-[var(--ef-line)] bg-[#100D0A] p-6 md:col-span-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="ef-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ef-faint)]">
                      03 / Forms
                    </span>
                    <Building2
                      className="h-4 w-4 text-[var(--ef-faint)]"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="ef-display mt-8 text-2xl leading-tight text-[var(--ef-ink)]">
                    Fields that know the property type.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ef-muted)]">
                    Plots, shops, and offices skip bedroom prompts automatically.
                  </p>
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
                    {["House", "Apartment", "Plot", "Shop", "Office"].map(
                      (type) => (
                        <span
                          key={type}
                          className="rounded-full border border-[var(--ef-line)] px-2.5 py-1 ef-mono text-[9px] text-[var(--ef-ink-soft)]"
                        >
                          {type}
                        </span>
                      ),
                    )}
                  </div>
                </motion.article>

                <motion.article
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    type: "spring",
                    stiffness: 180,
                    damping: 24,
                    delay: 0.05,
                  }}
                  className="ef-card flex min-h-[260px] flex-col rounded-2xl border border-[var(--ef-line)] bg-[#100D0A] p-6 md:col-span-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="ef-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ef-faint)]">
                      04 / Follow-up
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-[var(--ef-line)] text-[#8DB3FF]">
                      <Layers
                        className="h-4 w-4"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <h3 className="ef-display mt-8 text-2xl leading-tight text-[var(--ef-ink)]">
                    Status stays separate from fit.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ef-muted)]">
                    A buyer can be negotiating without pretending the property is
                    sold.
                  </p>
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
                    {PIPELINE.map((stage) => (
                      <span
                        key={stage}
                        className="rounded-full border border-[var(--ef-line)] px-2.5 py-1 ef-mono text-[9px] text-[var(--ef-ink-soft)]"
                      >
                        {stage}
                      </span>
                    ))}
                  </div>
                </motion.article>

                <motion.article
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    type: "spring",
                    stiffness: 180,
                    damping: 24,
                    delay: 0.1,
                  }}
                  className="ef-card flex min-h-[260px] flex-col rounded-2xl border border-[var(--ef-line)] bg-[#14110D] p-6 md:col-span-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="ef-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ef-faint)]">
                      05 / Access
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-[var(--ef-line)] text-[#8DB3FF]">
                      <ShieldCheck
                        className="h-4 w-4"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <h3 className="ef-display mt-8 text-2xl leading-tight text-[var(--ef-ink)]">
                    Owner-scoped by rule.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ef-muted)]">
                    Every read, create, update, and delete is checked against the
                    signed-in owner.
                  </p>
                  <div className="mt-auto pt-5">
                    <div className="flex items-center gap-2 rounded-lg border border-[var(--ef-line)] bg-[#0B0907] px-3 py-2.5">
                      <LockKeyhole
                        className="h-3.5 w-3.5 shrink-0 text-[#8DB3FF]"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                      <code className="ef-mono overflow-x-auto text-[9px] text-[var(--ef-muted)]">
                        request.auth.uid == resource.data.ownerId
                      </code>
                    </div>
                  </div>
                </motion.article>
              </div>
            </div>
          </section>

          <WorkspaceShowcase />

          {/* Cross-surface sync map */}
          <section className="relative overflow-hidden border-t border-[var(--ef-line)] bg-[#0B0907] py-20 sm:py-28">
            <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
              <div>
                <p className="ef-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--ef-accent-bright)]">
                  One account / three surfaces
                </p>
                <h2 className="ef-display mt-4 text-4xl leading-[0.96] text-[var(--ef-ink)] sm:text-6xl">
                  Carry the same record
                  <span className="block italic text-[var(--ef-muted)]">
                    from desk to site.
                  </span>
                </h2>
                <p className="mt-5 max-w-[50ch] text-[15px] leading-relaxed text-[var(--ef-muted)]">
                  Add a listing on the web workspace, then check client budgets
                  and owner conditions from your Android phone on location. Every
                  surface connects to the same Firebase workspace.
                </p>

                <div className="mt-8 divide-y divide-[var(--ef-line)] border-y border-[var(--ef-line)]">
                  {SURFACES.map(({ icon: Icon, label, detail, href }) => (
                    <Link
                      key={label}
                      href={href}
                      className="group flex items-center gap-4 py-3.5 transition-colors hover:text-white"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--ef-line)] text-[#8DB3FF] transition-colors group-hover:border-[#0866F5]/60">
                        <Icon
                          className="h-4 w-4"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-[var(--ef-ink)]">
                          {label}
                        </span>
                        <span className="mt-0.5 block ef-mono text-[10px] text-[var(--ef-faint)]">
                          {detail}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[var(--ef-faint)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>

                <p className="mt-4 ef-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ef-faint)]">
                  Same Firebase Auth account. Same Firestore collections.
                </p>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-[var(--ef-line)] bg-[#100D0A] p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <span className="ef-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ef-faint)]">
                    Sync map
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#6EA0FF]/30 bg-[#0866F5]/10 px-2.5 py-1 ef-mono text-[9px] uppercase tracking-[0.14em] text-[#8DB3FF]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#6EA0FF]"
                    />
                    Live
                  </span>
                </div>

                <div className="mt-8 grid grid-cols-3 gap-2">
                  {[
                    { icon: Monitor, label: "Web" },
                    { icon: Smartphone, label: "Android" },
                    { icon: Layers, label: "Desktop" },
                  ].map(({ icon: Icon, label }) => (
                    <div
                      key={label}
                      className="rounded-xl border border-[var(--ef-line)] bg-[#0B0907] p-3 text-center"
                    >
                      <Icon
                        className="mx-auto h-4 w-4 text-[var(--ef-ink-soft)]"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                      <p className="mt-2 ef-mono text-[9px] uppercase tracking-[0.12em] text-[var(--ef-muted)]">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>

                <svg
                  viewBox="0 0 100 24"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="h-14 w-full"
                >
                  <path
                    d="M16.66 0 V12 H83.33 V0 M50 0 V24"
                    fill="none"
                    stroke="var(--ef-line-strong)"
                    strokeWidth="0.4"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>

                <div className="mx-auto max-w-[300px] rounded-xl border border-[#0866F5]/40 bg-[#0866F5]/10 p-4 text-center">
                  <Database
                    className="mx-auto h-5 w-5 text-[#8DB3FF]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-sm font-medium text-[var(--ef-ink)]">
                    One Firestore ledger
                  </p>
                  <p className="mt-1 ef-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ef-faint)]">
                    ownerId scoped
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-[var(--ef-line)] pt-4">
                  <span className="ef-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ef-faint)]">
                    Auth / Firebase
                  </span>
                  <span className="flex items-center gap-2 ef-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ef-muted)]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#6EA0FF]"
                    />
                    In sync
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ, kept as four plain records */}
          <section className="border-y border-[var(--ef-line)] bg-[#0E0B09] py-20 sm:py-28">
            <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="ef-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--ef-accent-bright)]">
                    Questions / before sign-in
                  </p>
                  <h2 className="ef-display mt-4 text-4xl leading-[0.96] text-[var(--ef-ink)] sm:text-5xl">
                    Plain answers, kept short.
                  </h2>
                </div>
                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-2 self-start text-sm font-medium text-[var(--ef-ink-soft)] transition-colors hover:text-white sm:self-auto"
                >
                  Ask a question
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <div className="mt-12 grid gap-x-12 gap-y-8 md:grid-cols-2">
                {FAQS.map((item, index) => (
                  <article
                    key={item.q}
                    className="border-t border-[var(--ef-line)] pt-6"
                  >
                    <span className="ef-mono text-[10px] text-[var(--ef-faint)]">
                      0{index + 1}
                    </span>
                    <h3 className="mt-3 text-base font-medium text-[var(--ef-ink)]">
                      {item.q}
                    </h3>
                    <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-[var(--ef-muted)]">
                      {item.a}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Cobalt closing band */}
          <section className="relative overflow-hidden bg-[#0866F5] py-20 sm:py-28">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]"
            />
            <div className="relative mx-auto max-w-[900px] px-5 text-center sm:px-8">
              <p className="ef-mono text-[10px] font-medium uppercase tracking-[0.22em] text-white/70">
                Start with a clean ledger
              </p>
              <h2 className="ef-display mx-auto mt-5 max-w-[18ch] text-4xl leading-[0.95] text-white sm:text-6xl">
                Bring the whole desk into one record.
              </h2>
              <p className="mx-auto mt-5 max-w-[48ch] text-[15px] leading-relaxed text-white/80">
                Sign in with Google or email. Add your first listing or buyer,
                and the workspace stays yours.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href={appHref}
                  className="group inline-flex h-12 items-center justify-center gap-3 whitespace-nowrap rounded-full bg-[#0B0907] px-6 text-sm font-semibold text-[var(--ef-ink)] transition-colors hover:bg-[#1A1611]"
                >
                  <span>Open workspace</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/downloads"
                  className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/35 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                >
                  <Download
                    className="h-4 w-4"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span>Download the apps</span>
                </Link>
              </div>
            </div>
          </section>
        </main>

        <footer className="bg-[#080605] pt-16 pb-8">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
              <div>
                <EstateFlowLogo
                  variant="compact"
                  height={30}
                  href="/"
                  tone="dark"
                />
                <p className="mt-4 max-w-[32ch] text-sm leading-relaxed text-[var(--ef-muted)]">
                  Property and client management for Pakistani real estate. Find,
                  manage, and grow on one shared record.
                </p>
                <p className="mt-5 ef-mono text-[9px] uppercase tracking-[0.18em] text-[var(--ef-faint)]">
                  Find · Manage · Grow
                </p>
              </div>

              {FOOTER_GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="ef-mono text-[9px] font-medium uppercase tracking-[0.18em] text-[var(--ef-faint)]">
                    {group.title}
                  </p>
                  <nav
                    aria-label={`${group.title} links`}
                    className="mt-4 flex flex-col gap-2.5"
                  >
                    {group.links.map((link) => (
                      <Link
                        key={link.label}
                        href={link.href}
                        className="w-fit text-sm text-[var(--ef-muted)] transition-colors hover:text-[var(--ef-ink)]"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </nav>
                </div>
              ))}
            </div>

            <div className="mt-14 flex flex-col gap-3 border-t border-[var(--ef-line)] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="ef-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ef-faint)]">
                © {new Date().getFullYear()} EstateFlow. All rights reserved.
              </p>
              <p className="ef-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ef-faint)]">
                Built for property desks in Pakistan.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

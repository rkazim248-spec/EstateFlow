"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Building2,
  Check,
  LayoutDashboard,
  Plus,
  Search,
  SlidersHorizontal,
  Users,
  type LucideIcon,
} from "lucide-react";

import { ACCENTS } from "@/lib/constants";

type TabId = "dashboard" | "properties" | "clients" | "preferences";
type Appearance = "dark" | "light" | "system";

interface TabDefinition {
  id: TabId;
  label: string;
  note: string;
  icon: LucideIcon;
  heading: string;
  description: string;
  metrics: { label: string; value: string; note: string }[];
  rows: { left: string; right: string }[];
}

const TABS: TabDefinition[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    note: "Portfolio totals and recent records",
    icon: LayoutDashboard,
    heading: "Portfolio totals at a glance.",
    description:
      "See how rental, sale, buyer, and renter totals are grouped. Values shown here are sample records, not live account data.",
    metrics: [
      { label: "Properties", value: "24", note: "14 sell, 10 rent" },
      { label: "Clients", value: "38", note: "22 buyers, 16 renters" },
      { label: "For sale", value: "14", note: "Listings offered for sale" },
    ],
    rows: [
      { left: "DHA Phase 6, 1 Kanal House", right: "PKR 4.25 Crore" },
      { left: "Clifton Block 2, 3 Bed Apartment", right: "PKR 1.85 Lakh/mo" },
      { left: "Bahria Phase 8, 10 Marla Plot", right: "PKR 1.90 Crore" },
    ],
  },
  {
    id: "properties",
    label: "Properties",
    note: "Area units, prices, owner terms",
    icon: Building2,
    heading: "Units stay exactly as recorded.",
    description:
      "Marla, Kanal, Sqft, Sqyd, and Acre sit beside Lakh, Crore, and monthly rent figures without manual conversion.",
    metrics: [
      { label: "Types", value: "5", note: "House to office" },
      { label: "Statuses", value: "4", note: "Available to hold" },
      { label: "Area units", value: "5", note: "Native to Pakistan" },
    ],
    rows: [
      { left: "Bedrooms", right: "2 to 5 Bed D/D" },
      { left: "Owner terms", right: "Stored inline" },
      { left: "Statuses", right: "Available, sold, rented" },
    ],
  },
  {
    id: "clients",
    label: "Clients",
    note: "Budgets, intent, follow-up status",
    icon: Users,
    heading: "Follow-up stays separate from fit.",
    description:
      "Track whether a buyer or renter is New, Contacted, Negotiating, Closed, or Lost. Mobile matching compares purpose, type, budget, and bedrooms.",
    metrics: [
      { label: "Stages", value: "5", note: "New to closed" },
      { label: "Intents", value: "2", note: "Buy or rent" },
      { label: "Match criteria", value: "4", note: "Mobile app" },
    ],
    rows: [
      { left: "Tariq Mahmood (Negotiating)", right: "PKR 4.50 Crore" },
      { left: "Sanaullah Khan (Contacted)", right: "PKR 1.40 Lakh/mo" },
      { left: "Hina Farooq (New)", right: "PKR 2.10 Crore" },
    ],
  },
  {
    id: "preferences",
    label: "Preferences",
    note: "Appearance and accent colors",
    icon: SlidersHorizontal,
    heading: "Appearance for this workspace.",
    description:
      "Choose light, dark, or system mode and one of six accent colors for the web workspace.",
    metrics: [
      { label: "Accents", value: "6", note: "Web workspace" },
      { label: "Modes", value: "3", note: "Light, dark, system" },
      { label: "Saved", value: "Yes", note: "Web account" },
    ],
    rows: [
      { left: "Web workspace", right: "Next.js App Router" },
      { left: "Mobile client", right: "Flutter Android APK" },
      { left: "Desktop client", right: "Windows and Linux" },
    ],
  },
];

const CHART_DATA: Record<TabId, { label: string; value: number }[]> = {
  dashboard: [
    { label: "Sell", value: 14 },
    { label: "Rent", value: 10 },
    { label: "Buyers", value: 22 },
    { label: "Renters", value: 16 },
  ],
  properties: [
    { label: "House", value: 9 },
    { label: "Apt", value: 7 },
    { label: "Plot", value: 5 },
    { label: "Shop", value: 2 },
    { label: "Office", value: 1 },
  ],
  clients: [
    { label: "New", value: 8 },
    { label: "Contact", value: 11 },
    { label: "Negot.", value: 7 },
    { label: "Closed", value: 9 },
    { label: "Lost", value: 3 },
  ],
  preferences: [],
};

const CHART_TITLES: Record<TabId, string> = {
  dashboard: "Portfolio mix",
  properties: "Inventory by type",
  clients: "Follow-up mix",
  preferences: "Shared settings",
};

const ACCENT_VALUES: Record<string, string> = {
  teal: "#0F766E",
  indigo: "#2563EB",
  violet: "#7C3AED",
  cyan: "#0891B2",
  terracotta: "#C2410C",
  forest: "#166534",
};

export function WorkspaceShowcase() {
  const [activeId, setActiveId] = useState<TabId>("dashboard");
  const [appearance, setAppearance] = useState<Appearance>("dark");
  const [accentId, setAccentId] = useState<string>("indigo");

  const active = TABS.find((tab) => tab.id === activeId) ?? TABS[0];
  const selectedAccent = ACCENTS.find((accent) => accent.id === accentId) ?? ACCENTS[0];
  const accentValue = ACCENT_VALUES[accentId] ?? "#0F766E";
  const resolvedMode = appearance === "system" ? "dark" : appearance;
  const chart = CHART_DATA[active.id];
  const chartMax = Math.max(...chart.map((item) => item.value), 1);

  const themeVars = {
    "--ws-bg": resolvedMode === "light" ? "#F5F1E8" : "#0C0A08",
    "--ws-surface": resolvedMode === "light" ? "#FFFCF6" : "#14110D",
    "--ws-ink": resolvedMode === "light" ? "#1B1712" : "#F3EEE4",
    "--ws-muted": resolvedMode === "light" ? "#6E6458" : "#9A8F7E",
    "--ws-line":
      resolvedMode === "light" ? "rgba(27,23,18,0.14)" : "rgba(243,238,228,0.12)",
    "--ws-line-strong":
      resolvedMode === "light" ? "rgba(27,23,18,0.24)" : "rgba(243,238,228,0.22)",
    "--ws-accent": accentValue,
  } as CSSProperties;

  return (
    <section
      id="workspace"
      className="scroll-mt-24 border-t border-[var(--ef-line)] bg-[#0E0B09] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-14">
          <div>
            <p className="ef-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--ef-accent-bright)]">
              Workspace / cross-surface
            </p>
            <h2 className="ef-display mt-4 text-4xl leading-[0.96] text-[var(--ef-ink)] sm:text-6xl">
              One workspace,
              <span className="block italic text-[var(--ef-muted)]">
                three surfaces.
              </span>
            </h2>
            <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-[var(--ef-muted)]">
              Inspect how each screen is organized before signing in. Figures in
              this preview are sample workspace records.
            </p>

            <div className="mt-8" role="group" aria-label="Workspace views">
              {TABS.map((tab, index) => {
                const activeTab = tab.id === activeId;
                const Icon = tab.icon;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveId(tab.id)}
                    aria-pressed={activeTab}
                    aria-controls="workspace-preview"
                    className={`group flex w-full items-start gap-4 border-b border-[var(--ef-line)] py-4 text-left transition-colors ${
                      activeTab
                        ? "text-[var(--ef-ink)]"
                        : "text-[var(--ef-muted)] hover:text-[var(--ef-ink)]"
                    }`}
                  >
                    <span
                      className={`ef-mono mt-1 text-[10px] ${
                        activeTab
                          ? "text-[#8DB3FF]"
                          : "text-[var(--ef-faint)]"
                      }`}
                    >
                      0{index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-sm font-medium">
                          <Icon
                            className="h-3.5 w-3.5"
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                          {tab.label}
                        </span>
                        <ArrowUpRight
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                            activeTab
                              ? "text-[#8DB3FF]"
                              : "text-[var(--ef-faint)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          }`}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-[var(--ef-faint)]">
                        {tab.note}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/workspace"
              className="group mt-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--ef-ink-soft)] transition-colors hover:text-white"
            >
              Full workspace tour
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </Link>

            <p className="mt-5 ef-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ef-faint)]">
              Appearance preferences are saved with your web account.
            </p>
          </div>

          <div
            id="workspace-preview"
            className="overflow-hidden rounded-2xl border border-[var(--ef-line-strong)] bg-[var(--ws-bg)] text-[var(--ws-ink)] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.85)] transition-colors duration-300"
            style={themeVars}
          >
            <div className="flex min-h-[480px]">
              <aside className="hidden w-14 shrink-0 flex-col items-center gap-2 border-r border-[var(--ws-line)] py-4 sm:flex">
                <span
                  className="grid h-7 w-7 place-items-center rounded-lg text-[10px] font-semibold text-white"
                  style={{ backgroundColor: accentValue }}
                >
                  EF
                </span>
                <div className="mt-3 flex flex-col gap-1.5">
                  {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const activeTab = tab.id === activeId;

                    return (
                      <span
                        key={tab.id}
                        title={tab.label}
                        aria-hidden="true"
                        className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${
                          activeTab
                            ? "text-white"
                            : "text-[var(--ws-muted)]"
                        }`}
                        style={
                          activeTab
                            ? { backgroundColor: accentValue }
                            : undefined
                        }
                      >
                        <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </span>
                    );
                  })}
                </div>
                <span className="mt-auto grid h-7 w-7 place-items-center rounded-full border border-[var(--ws-line)] text-[9px] text-[var(--ws-muted)]">
                  TM
                </span>
              </aside>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--ws-line)] px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="ef-mono truncate text-[9px] text-[var(--ws-muted)]">
                      estateflow / {active.id}
                    </span>
                    <span className="shrink-0 rounded-full border border-[var(--ws-line)] px-2 py-0.5 ef-mono text-[8px] uppercase tracking-[0.14em] text-[var(--ws-muted)]">
                      Sample
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="hidden items-center gap-2 rounded-full border border-[var(--ws-line)] px-3 py-1.5 sm:flex">
                      <Search
                        className="h-3 w-3 text-[var(--ws-muted)]"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                      <span className="ef-mono text-[8px] text-[var(--ws-muted)]">
                        Search records
                      </span>
                    </div>
                    <span
                      className="grid h-7 w-7 place-items-center rounded-full text-[9px] font-semibold text-white"
                      style={{ backgroundColor: accentValue }}
                    >
                      TM
                    </span>
                  </div>
                </div>

                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 220, damping: 25 }}
                  className="p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="ef-mono text-[8px] uppercase tracking-[0.16em] text-[var(--ws-muted)]">
                        {active.label} view
                      </p>
                      <h3 className="mt-1 text-base font-semibold leading-snug text-[var(--ws-ink)] sm:text-lg">
                        {active.heading}
                      </h3>
                      <p className="mt-1 max-w-[52ch] text-[10px] leading-relaxed text-[var(--ws-muted)] sm:text-[11px]">
                        {active.description}
                      </p>
                    </div>
                    <span
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[9px] font-semibold text-white"
                      style={{ backgroundColor: accentValue }}
                    >
                      <Plus
                        className="h-3 w-3"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      Add record
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {active.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="rounded-lg border border-[var(--ws-line)] bg-[var(--ws-surface)] p-2.5"
                      >
                        <span className="block truncate ef-mono text-[8px] uppercase tracking-[0.12em] text-[var(--ws-muted)]">
                          {metric.label}
                        </span>
                        <strong className="mt-1 block ef-mono text-lg font-semibold text-[var(--ws-ink)]">
                          {metric.value}
                        </strong>
                        <span className="mt-0.5 block truncate text-[9px] text-[var(--ws-muted)]">
                          {metric.note}
                        </span>
                      </div>
                    ))}
                  </div>

                  {active.id === "preferences" ? (
                    <>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-lg border border-[var(--ws-line)] bg-[var(--ws-surface)] p-3">
                          <p className="ef-mono text-[8px] uppercase tracking-[0.12em] text-[var(--ws-muted)]">
                            Appearance
                          </p>
                          <div className="mt-2 grid grid-cols-3 gap-1 rounded-md border border-[var(--ws-line)] p-1">
                            {(["Dark", "Light", "System"] as const).map(
                              (option) => {
                                const value =
                                  option.toLowerCase() as Appearance;
                                const selected = appearance === value;

                                return (
                                  <button
                                    key={option}
                                    type="button"
                                    onClick={() => setAppearance(value)}
                                    aria-pressed={selected}
                                    className={`min-h-[32px] rounded px-1.5 py-1.5 text-[9px] font-medium transition-colors ${
                                      selected
                                        ? "bg-[var(--ws-accent)] text-white"
                                        : "text-[var(--ws-muted)] hover:text-[var(--ws-ink)]"
                                    }`}
                                  >
                                    {option}
                                  </button>
                                );
                              },
                            )}
                          </div>
                          <p className="mt-2 text-[9px] leading-relaxed text-[var(--ws-muted)]">
                            System follows the device setting. The preview uses
                            dark for System.
                          </p>
                        </div>

                        <div className="rounded-lg border border-[var(--ws-line)] bg-[var(--ws-surface)] p-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="ef-mono text-[8px] uppercase tracking-[0.12em] text-[var(--ws-muted)]">
                              Accent
                            </p>
                            <span className="ef-mono text-[8px] text-[var(--ws-muted)]">
                              {selectedAccent.name}
                            </span>
                          </div>
                          <div className="mt-2 grid grid-cols-3 gap-1.5">
                            {ACCENTS.map((accent) => {
                              const selected = accent.id === accentId;

                              return (
                                <button
                                  key={accent.id}
                                  type="button"
                                  onClick={() => setAccentId(accent.id)}
                                  aria-pressed={selected}
                                  className={`flex min-h-[32px] items-center gap-1.5 rounded-md border px-1.5 py-1.5 text-[9px] transition-colors ${
                                    selected
                                      ? "border-[var(--ws-ink)] text-[var(--ws-ink)]"
                                      : "border-[var(--ws-line)] text-[var(--ws-muted)] hover:border-[var(--ws-line-strong)]"
                                  }`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{
                                      backgroundColor: ACCENT_VALUES[accent.id],
                                    }}
                                  />
                                  <span className="truncate">{accent.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <p className="mt-2.5 flex items-center gap-1.5 ef-mono text-[8px] uppercase tracking-[0.1em] text-[var(--ws-muted)]">
                        <Check
                          className="h-3 w-3"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        Appearance preferences are saved with this web account.
                      </p>
                    </>
                  ) : (
                    <div className="mt-3 grid gap-3 lg:grid-cols-[1.25fr_0.75fr]">
                      <div className="overflow-hidden rounded-lg border border-[var(--ws-line)] bg-[var(--ws-surface)]">
                        <div className="flex items-center justify-between border-b border-[var(--ws-line)] px-3 py-2">
                          <span className="ef-mono text-[8px] uppercase tracking-[0.12em] text-[var(--ws-muted)]">
                            Recent records
                          </span>
                          <span className="ef-mono text-[8px] text-[var(--ws-muted)]">
                            View all
                          </span>
                        </div>
                        <div className="divide-y divide-[var(--ws-line)]">
                          {active.rows.map((row, index) => (
                            <div
                              key={row.left}
                              className="flex items-center gap-2 px-3 py-2.5"
                            >
                              <span className="grid h-5 w-5 shrink-0 place-items-center rounded border border-[var(--ws-line)] ef-mono text-[7px] text-[var(--ws-muted)]">
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <span className="min-w-0 flex-1 truncate text-[10px] text-[var(--ws-ink)]">
                                {row.left}
                              </span>
                              <span className="shrink-0 ef-mono text-[8px] text-[var(--ws-muted)]">
                                {row.right}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-lg border border-[var(--ws-line)] bg-[var(--ws-surface)] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="ef-mono text-[8px] uppercase tracking-[0.12em] text-[var(--ws-muted)]">
                            {CHART_TITLES[active.id]}
                          </span>
                          <span className="ef-mono text-[8px] text-[var(--ws-muted)]">
                            {active.label}
                          </span>
                        </div>
                        <div className="mt-3 flex h-24 items-end gap-1.5">
                          {chart.map((item) => (
                            <div
                              key={item.label}
                              className="flex h-full min-w-0 flex-1 flex-col justify-end gap-1"
                            >
                              <span className="text-center ef-mono text-[8px] text-[var(--ws-muted)]">
                                {item.value}
                              </span>
                              <div
                                className="w-full rounded-t-[3px]"
                                style={{
                                  height: `${Math.max(
                                    8,
                                    (item.value / chartMax) * 100,
                                  )}%`,
                                  backgroundColor: accentValue,
                                  opacity: 0.85,
                                }}
                              />
                              <span className="truncate text-center text-[8px] text-[var(--ws-muted)]">
                                {item.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[var(--ws-line)] px-4 py-2.5">
              <span className="flex items-center gap-1.5 ef-mono text-[8px] uppercase tracking-[0.12em] text-[var(--ws-muted)]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: accentValue }}
                />
                Example data
              </span>
              <span className="ef-mono text-[8px] uppercase tracking-[0.12em] text-[var(--ws-muted)]">
                Sample preview
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

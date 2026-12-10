"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  AlertTriangle,
  Building2,
  Check,
  MapPin,
  Scale,
  UserRound,
} from "lucide-react";

import {
  compareBedrooms,
  purposeMatches,
} from "@/lib/matching";
import {
  formatAmountWithUnit,
  formatArea,
  formatPkr,
  formatPkrCompact,
} from "@/lib/money";
import type { ClientRecord, PropertyRecord } from "@/lib/types";

interface SampleScenario {
  id: string;
  tabLabel: string;
  summary: string;
  property: PropertyRecord;
  client: ClientRecord;
}

const SCENARIOS: SampleScenario[] = [
  {
    id: "dha-house",
    tabLabel: "DHA Phase 6 Villa",
    summary: "Purpose, type, budget, and bedroom details align",
    property: {
      id: "sample-prop-1",
      name: "Corner Designer House, Street 14",
      purpose: "Sell",
      type: "House",
      bedrooms: "5 Bed D/D",
      customBedrooms: "",
      area: 1,
      areaUnit: "Kanal",
      price: 4.25,
      priceUnit: "Crore",
      location: "DHA Phase 6, Lahore",
      status: "Available",
      ownerName: "Kamran Siddiqui",
      ownerPhone: "+92 300 8412209",
      ownerCondition: "Possession ready",
      description: "",
      bathrooms: "",
      imageUrl: "",
      ownerId: null,
      normalizedPrice: 42_500_000,
      shareEnabled: false,
      shareToken: "",
      shareShowContact: false,
      shareUpdatedAt: null,
      createdAt: null,
      updatedAt: null,
    },
    client: {
      id: "sample-client-1",
      name: "Tariq Mahmood",
      phone: "+92 321 4409182",
      purpose: "Want to Buy",
      type: "House",
      bedrooms: "5 Bed D/D",
      customBedrooms: "",
      budget: 4.5,
      budgetUnit: "Crore",
      location: "DHA Phase 6, Lahore",
      requirements: "South-facing, near main boulevard",
      condition: "Direct buyer, token ready",
      status: "Negotiating",
      ownerId: null,
      normalizedBudget: 45_000_000,
      createdAt: null,
      updatedAt: null,
    },
  },
  {
    id: "clifton-apartment",
    tabLabel: "Clifton 3 Bed Rental",
    summary: "The normalized monthly budget is below the asking rent",
    property: {
      id: "sample-prop-2",
      name: "Sea-View Residence, Floor 6",
      purpose: "Rent",
      type: "Apartment",
      bedrooms: "3 Bed D/D",
      customBedrooms: "",
      area: 2150,
      areaUnit: "Sqft",
      price: 1.85,
      priceUnit: "Lakh Per Month",
      location: "Clifton Block 2, Karachi",
      status: "Available",
      ownerName: "Faisal Qureshi",
      ownerPhone: "+92 333 2190441",
      ownerCondition: "Family preferred",
      description: "",
      bathrooms: "",
      imageUrl: "",
      ownerId: null,
      normalizedPrice: 185_000,
      shareEnabled: false,
      shareToken: "",
      shareShowContact: false,
      shareUpdatedAt: null,
      createdAt: null,
      updatedAt: null,
    },
    client: {
      id: "sample-client-2",
      name: "Sanaullah Khan",
      phone: "+92 301 9912340",
      purpose: "Want to Rent",
      type: "Apartment",
      bedrooms: "3 Bed D/D",
      customBedrooms: "",
      budget: 1.4,
      budgetUnit: "Lakh Per Month",
      location: "Clifton",
      requirements: "Backup generator and covered parking",
      condition: "Move-in next month",
      status: "Contacted",
      ownerId: null,
      normalizedBudget: 140_000,
      createdAt: null,
      updatedAt: null,
    },
  },
  {
    id: "bahria-plot",
    tabLabel: "Bahria 10 Marla Plot",
    summary: "Location is visible for follow-up, not used as a match filter",
    property: {
      id: "sample-prop-3",
      name: "Sector E Residential Plot",
      purpose: "Sell",
      type: "Plot",
      bedrooms: "",
      customBedrooms: "",
      area: 10,
      areaUnit: "Marla",
      price: 1.9,
      priceUnit: "Crore",
      location: "Bahria Town Phase 8, Rawalpindi",
      status: "Available",
      ownerName: "Nadeem Akhtar",
      ownerPhone: "+92 345 5520194",
      ownerCondition: "All dues clear",
      description: "",
      bathrooms: "",
      imageUrl: "",
      ownerId: null,
      normalizedPrice: 19_000_000,
      shareEnabled: false,
      shareToken: "",
      shareShowContact: false,
      shareUpdatedAt: null,
      createdAt: null,
      updatedAt: null,
    },
    client: {
      id: "sample-client-3",
      name: "Hina Farooq",
      phone: "+92 312 8830129",
      purpose: "Want to Buy",
      type: "Plot",
      bedrooms: "",
      customBedrooms: "",
      budget: 2.1,
      budgetUnit: "Crore",
      location: "DHA Phase 2, Islamabad",
      requirements: "Level plot with possession",
      condition: "Cash buyer",
      status: "New",
      ownerId: null,
      normalizedBudget: 21_000_000,
      createdAt: null,
      updatedAt: null,
    },
  },
];

const DIMENSIONS = [
  { label: "Purpose", note: "Buy or rent" },
  { label: "Property type", note: "Category" },
  { label: "Budget", note: "Normalized PKR" },
  { label: "Bedrooms", note: "Configuration" },
] as const;

interface MatchCheck {
  passed: boolean;
  reason: string;
  needsConfirmation?: boolean;
}

function evaluateScenario(scenario: SampleScenario) {
  const { property, client } = scenario;
  const bedroomCheck = compareBedrooms(property, client);
  const checks: MatchCheck[] = [
    {
      passed: purposeMatches(property, client),
      reason:
        property.purpose === "Rent"
          ? "The property is for rent and the client wants to rent."
          : "The property is for sale and the client wants to buy.",
    },
    {
      passed: property.type === client.type,
      reason:
        property.type === client.type
          ? `Both records are for ${property.type.toLowerCase()}.`
          : `The client wants a ${client.type.toLowerCase()}, not a ${property.type.toLowerCase()}.`,
    },
    {
      passed: property.normalizedPrice <= client.normalizedBudget,
      reason:
        property.normalizedPrice <= client.normalizedBudget
          ? "The normalized PKR budget covers the asking price."
          : "The normalized PKR asking price is above the client's budget.",
    },
    {
      passed: bedroomCheck.compatible,
      reason: bedroomCheck.reason,
      needsConfirmation: bedroomCheck.indeterminate,
    },
  ];
  const score = checks.filter((check) => check.passed).length;
  const needsConfirmation = checks.some(
    (check) => check.passed && check.needsConfirmation === true,
  );

  return {
    checks,
    score,
    maxScore: checks.length,
    needsConfirmation,
    label:
      score < checks.length
        ? "Needs review"
        : needsConfirmation
          ? "Confirm details"
          : "Criteria fit",
  };
}

export function MatchExplorer() {
  const [selectedId, setSelectedId] = useState<string>(SCENARIOS[0].id);
  const scenario =
    SCENARIOS.find((item) => item.id === selectedId) ?? SCENARIOS[0];
  const assessment = evaluateScenario(scenario);
  const isStrong = assessment.label === "Criteria fit";

  const stampClass = isStrong
    ? "border-[#6EA0FF]/40 bg-[#0866F5]/15 text-[#8DB3FF]"
    : "border-[#D9A45B]/40 bg-[#D9A45B]/10 text-[#E5BE85]";

  return (
    <section
      id="matching"
      className="scroll-mt-24 border-t border-[var(--ef-line)] bg-[#0E0B09] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[62ch]">
            <p className="ef-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--ef-accent-bright)]">
              Mobile matching / four checks
            </p>
            <h2 className="ef-display mt-4 text-4xl leading-[0.96] text-[var(--ef-ink)] sm:text-6xl">
              A match you can
              <span className="italic text-[var(--ef-accent-bright)]">
                {" "}
                defend.
              </span>
            </h2>
            <p className="mt-5 max-w-[54ch] text-[15px] leading-relaxed text-[var(--ef-muted)]">
              The mobile app compares purpose, property type, normalized PKR
              budget, and bedroom requirements. Location stays visible as
              context, not a pass/fail filter.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-2 pb-1 lg:flex">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#6EA0FF]"
            />
            <span className="ef-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ef-faint)]">
              Example data / not live
            </span>
          </div>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12 lg:items-start">
          {/* Case selector */}
          <div className="lg:col-span-4">
            <div className="flex items-center justify-between border-b border-[var(--ef-line)] pb-3">
              <span className="ef-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ef-muted)]">
                Example cases
              </span>
              <span className="ef-mono text-[10px] text-[var(--ef-faint)]">
                03 examples
              </span>
            </div>

            <div className="mt-3 space-y-2" role="group" aria-label="Sample match cases">
              {SCENARIOS.map((item, index) => {
                const active = item.id === scenario.id;
                const itemAssessment = evaluateScenario(item);
                const itemStrong = itemAssessment.label === "Criteria fit";

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    aria-pressed={active}
                    className={`group w-full rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? "border-[#0866F5]/60 bg-[#0866F5]/[0.08]"
                        : "border-[var(--ef-line)] bg-[#100D0A] hover:border-[var(--ef-line-strong)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`ef-mono text-[10px] ${
                            active
                              ? "text-[#8DB3FF]"
                              : "text-[var(--ef-faint)]"
                          }`}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="truncate text-sm font-medium text-[var(--ef-ink)]">
                          {item.tabLabel}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 ef-mono text-[9px] ${
                          itemStrong
                            ? "border-[#6EA0FF]/40 bg-[#0866F5]/15 text-[#8DB3FF]"
                            : "border-[#D9A45B]/40 bg-[#D9A45B]/10 text-[#E5BE85]"
                        }`}
                      >
                        {itemAssessment.score}/{itemAssessment.maxScore}
                      </span>
                    </div>
                    <p className="mt-2 pl-6 text-xs leading-relaxed text-[var(--ef-muted)]">
                      {item.summary}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 pl-6 ef-mono text-[9px] text-[var(--ef-faint)]">
                      <span>
                        {formatAmountWithUnit(
                          item.property.price,
                          item.property.priceUnit,
                        )}
                      </span>
                      <span>
                        {formatArea(
                          item.property.area,
                          item.property.areaUnit,
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-[var(--ef-faint)]">
              <Scale
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              Example comparisons use recorded fields only. Availability and
              follow-up status do not affect the fit.
            </p>
          </div>

          {/* Case file */}
          <motion.div
            key={scenario.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="overflow-hidden rounded-2xl border border-[var(--ef-line)] bg-[#100D0A] lg:col-span-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ef-line)] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="ef-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ef-faint)]">
                  Example /{" "}
                  {String(
                    SCENARIOS.findIndex((item) => item.id === scenario.id) + 1,
                  ).padStart(2, "0")}
                </span>
                <span
                  aria-hidden="true"
                  className="h-3 w-px bg-[var(--ef-line)]"
                />
                <span className="ef-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ef-muted)]">
                  {scenario.property.purpose === "Rent" ? "Rental" : "Sale"}
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ef-mono text-[9px] uppercase tracking-[0.12em] ${stampClass}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    isStrong ? "bg-[#6EA0FF]" : "bg-[#E5BE85]"
                  }`}
                />
                {assessment.label}
              </span>
            </div>

            <div className="px-5 py-5 sm:px-6 sm:py-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="ef-display text-2xl leading-tight text-[var(--ef-ink)] sm:text-3xl">
                    {scenario.property.name}
                  </h3>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--ef-muted)]">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <span>{scenario.property.location}</span>
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--ef-line)] bg-[#0B0907] px-4 py-3 text-right">
                  <p className="ef-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ef-faint)]">
                    Checks passed
                  </p>
                  <p className="mt-1 ef-mono text-2xl text-[var(--ef-ink)]">
                    {assessment.score}
                    <span className="text-sm text-[var(--ef-faint)]">
                      {" "}
                      / {assessment.maxScore}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-6 grid overflow-hidden rounded-xl border border-[var(--ef-line)] sm:grid-cols-2">
                <div className="border-b border-[var(--ef-line)] p-4 sm:border-b-0 sm:border-r">
                  <div className="flex items-center gap-2 ef-mono text-[9px] uppercase tracking-[0.14em] text-[#8DB3FF]">
                    <Building2
                      className="h-3.5 w-3.5"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    Property
                  </div>
                  <p className="mt-2 truncate text-sm font-medium text-[var(--ef-ink)]">
                    {scenario.property.name}
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="text-[var(--ef-faint)]">Asking</dt>
                      <dd className="mt-0.5 ef-mono text-[var(--ef-ink-soft)]">
                        {formatPkr(scenario.property.normalizedPrice)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ef-faint)]">Area</dt>
                      <dd className="mt-0.5 ef-mono text-[var(--ef-ink-soft)]">
                        {formatArea(
                          scenario.property.area,
                          scenario.property.areaUnit,
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ef-faint)]">Type</dt>
                      <dd className="mt-0.5 text-[var(--ef-ink-soft)]">
                        {scenario.property.type}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ef-faint)]">Owner terms</dt>
                      <dd className="mt-0.5 truncate text-[var(--ef-ink-soft)]">
                        {scenario.property.ownerCondition}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="p-4">
                  <div className="flex items-center gap-2 ef-mono text-[9px] uppercase tracking-[0.14em] text-[#8DB3FF]">
                    <UserRound
                      className="h-3.5 w-3.5"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    Client
                  </div>
                  <p className="mt-2 truncate text-sm font-medium text-[var(--ef-ink)]">
                    {scenario.client.name}
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="text-[var(--ef-faint)]">Budget</dt>
                      <dd className="mt-0.5 ef-mono text-[var(--ef-ink-soft)]">
                        {formatPkr(scenario.client.normalizedBudget)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ef-faint)]">Intent</dt>
                      <dd className="mt-0.5 text-[var(--ef-ink-soft)]">
                        {scenario.client.purpose}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ef-faint)]">Status</dt>
                      <dd className="mt-0.5 text-[var(--ef-ink-soft)]">
                        {scenario.client.status}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ef-faint)]">Preference</dt>
                      <dd className="mt-0.5 truncate text-[var(--ef-ink-soft)]">
                        {scenario.client.location}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <BudgetScale
                price={scenario.property.normalizedPrice}
                budget={scenario.client.normalizedBudget}
                isRent={scenario.property.purpose === "Rent"}
              />

              <div className="mt-6">
                <div className="flex items-center justify-between gap-4">
                  <p className="ef-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ef-faint)]">
                    Dimension ledger
                  </p>
                  <p className="ef-mono text-[9px] text-[var(--ef-faint)]">
                    {assessment.score} of {assessment.maxScore} passed
                  </p>
                </div>

                <div className="mt-3 divide-y divide-[var(--ef-line)] border-y border-[var(--ef-line)]">
                  {DIMENSIONS.map((dimension, index) => {
                    const check = assessment.checks[index];
                    const passed = check.passed;
                    const confirm = passed && check.needsConfirmation;

                    return (
                      <div
                        key={dimension.label}
                        className="flex items-start gap-3 py-3"
                      >
                        <span className="w-5 shrink-0 pt-0.5 ef-mono text-[9px] text-[var(--ef-faint)]">
                          0{index + 1}
                        </span>
                        <span
                          className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                            passed
                              ? "border-[#6EA0FF]/40 bg-[#0866F5]/15 text-[#8DB3FF]"
                              : "border-[#D9A45B]/40 bg-[#D9A45B]/10 text-[#E5BE85]"
                          }`}
                        >
                          {passed ? (
                            <Check
                              className="h-2.5 w-2.5"
                              strokeWidth={2.2}
                              aria-hidden="true"
                            />
                          ) : (
                            <AlertTriangle
                              className="h-2.5 w-2.5"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="text-xs font-medium text-[var(--ef-ink)]">
                              {dimension.label}
                            </span>
                            <span className="ef-mono text-[8px] uppercase tracking-[0.12em] text-[var(--ef-faint)]">
                              {dimension.note}
                            </span>
                            {confirm ? (
                              <span className="rounded-full border border-[var(--ef-line)] px-2 py-0.5 ef-mono text-[8px] uppercase tracking-[0.1em] text-[var(--ef-muted)]">
                                Confirm
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--ef-muted)]">
                            {check.reason}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function BudgetScale({
  price,
  budget,
  isRent,
}: {
  price: number;
  budget: number;
  isRent: boolean;
}) {
  const ceiling = Math.max(price, budget) * 1.12;
  const pricePercent = Math.min(100, (price / ceiling) * 100);
  const budgetPercent = Math.min(100, (budget / ceiling) * 100);
  const withinBudget = price <= budget;
  const gap = Math.abs(budget - price);

  return (
    <div className="mt-6 rounded-xl border border-[var(--ef-line)] bg-[#0B0907] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 ef-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ef-faint)]">
          <Scale
            className="h-3.5 w-3.5"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          {isRent ? "Monthly budget scale" : "Budget scale"}
        </div>
        <span
          className={`ef-mono text-[9px] uppercase tracking-[0.12em] ${
            withinBudget ? "text-[#8DB3FF]" : "text-[#E5BE85]"
          }`}
        >
          {withinBudget
            ? `${formatPkrCompact(gap)} headroom`
            : `${formatPkrCompact(gap)} over`}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 ef-mono text-[10px]">
        <span className="text-[var(--ef-ink-soft)]">
          Budget {formatPkrCompact(budget)}
        </span>
        <span className="text-[#8DB3FF]">
          Asking {formatPkrCompact(price)}
        </span>
      </div>

      <div
        role="img"
        aria-label={`Budget ${formatPkr(budget)} compared with asking price ${formatPkr(
          price,
        )}. The price is ${
          withinBudget ? "within" : "above"
        } the budget by ${formatPkr(gap)}.`}
        className="relative mt-3 h-10"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-5 h-px bg-[var(--ef-line-strong)]"
        />
        <div
          aria-hidden="true"
          className="absolute left-0 top-5 h-0.5 bg-[#0866F5]"
          style={{ width: `${pricePercent}%` }}
        />
        <div
          aria-hidden="true"
          className="absolute top-2 h-7 w-px -translate-x-1/2 bg-[var(--ef-ink-soft)]"
          style={{ left: `${budgetPercent}%` }}
        />
        <div
          aria-hidden="true"
          className="absolute top-[17px] h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-[#0B0907] bg-[#8DB3FF]"
          style={{ left: `${pricePercent}%` }}
        />
      </div>

      <div className="flex justify-between gap-4 ef-mono text-[8px] uppercase tracking-[0.12em] text-[var(--ef-faint)]">
        <span>0</span>
        <span>{formatPkrCompact(ceiling)}</span>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  MapPin,
  Phone,
  Ruler,
  ShieldCheck,
} from "lucide-react";

import { AREA_UNIT_LABELS } from "@/lib/constants";
import { formatAmountWithUnit, formatNumberPK, formatPkr, toPkr } from "@/lib/money";
import { getSharedProperty } from "@/lib/share-server";
import type { PublicPropertySnapshot } from "@/lib/share-types";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ token: string }> };

function resolvedBedrooms(snapshot: PublicPropertySnapshot): string {
  return snapshot.bedrooms === "Custom" && snapshot.customBedrooms.trim()
    ? snapshot.customBedrooms.trim()
    : snapshot.bedrooms;
}

function listingDescription(snapshot: PublicPropertySnapshot): string {
  if (snapshot.description) return snapshot.description.slice(0, 160);
  const purpose = snapshot.purpose === "Rent" ? "for rent" : "for sale";
  const location = snapshot.location ? ` in ${snapshot.location}` : "";
  return `${snapshot.type} ${purpose}${location}. View the listing details and price on EstateFlow.`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { token } = await params;
  const shared = await getSharedProperty(token);
  if (!shared) {
    return {
      title: "Property link unavailable",
      description: "This property link is no longer active.",
      robots: { index: false, follow: false },
    };
  }

  const snapshot = shared.snapshot;
  const title = snapshot.location
    ? `${snapshot.name} in ${snapshot.location}`
    : snapshot.name;
  const description = listingDescription(snapshot);
  const image = snapshot.imageUrl
    ? [{ url: snapshot.imageUrl, alt: snapshot.name }]
    : undefined;

  return {
    title,
    description,
    alternates: { canonical: `/property/${token}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/property/${token}`,
      siteName: "EstateFlow",
      ...(image ? { images: image } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: image } : {}),
    },
    robots: { index: true, follow: true },
  };
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Building2;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-field border border-border bg-surface-2/60 px-3 py-2.5">
      <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-1 break-words text-[13px] font-medium text-ink">{value}</dd>
    </div>
  );
}

export default async function PublicPropertyPage({ params }: PageProps) {
  const { token } = await params;
  const shared = await getSharedProperty(token);
  if (!shared) notFound();

  const snapshot = shared.snapshot;
  const bedrooms = resolvedBedrooms(snapshot);
  const normalized = toPkr(snapshot.price, snapshot.priceUnit);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: snapshot.name,
    description: listingDescription(snapshot),
    url: `${siteUrl.replace(/\/+$/, "")}/property/${token}`,
    ...(snapshot.imageUrl ? { image: snapshot.imageUrl } : {}),
    ...(snapshot.location
      ? {
          address: {
            "@type": "PostalAddress",
            addressLocality: snapshot.location,
          },
        }
      : {}),
    ...(snapshot.price > 0
      ? {
          offers: {
            "@type": "Offer",
            price: normalized,
            priceCurrency: "PKR",
            availability:
              snapshot.status === "Available"
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
          },
        }
      : {}),
  };

  return (
    <main className="min-h-screen bg-bg pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <header className="border-b border-border bg-surface/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-[13px] font-bold text-accent-ink">
              EF
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.01em] text-ink">
              EstateFlow
            </span>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden="true" />
            Public listing
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 pt-5 sm:px-6 sm:pt-7">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          EstateFlow
        </Link>

        <article className="mt-4 overflow-hidden rounded-card border border-border bg-surface">
          {snapshot.imageUrl ? (
            // External URLs are used deliberately; Firebase Storage is not required.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={snapshot.imageUrl}
              alt={snapshot.name}
              className="aspect-[16/8] w-full bg-surface-2 object-cover sm:aspect-[16/7]"
            />
          ) : (
            <div className="flex aspect-[16/6] w-full items-center justify-center bg-surface-2 text-muted">
              <Building2 className="h-10 w-10" strokeWidth={1.4} aria-hidden="true" />
            </div>
          )}

          <div className="p-4 sm:p-6">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full border border-transparent bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent">
                {snapshot.purpose === "Rent" ? "For rent" : "For sale"}
              </span>
              <span className="rounded-full border border-border bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-ink-2">
                {snapshot.type}
              </span>
              <span className="rounded-full border border-border bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-ink-2">
                {snapshot.status}
              </span>
            </div>

            <h1 className="mt-3 break-words text-[28px] font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-[34px]">
              {snapshot.name}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              {snapshot.location || "Location not recorded"}
            </p>

            <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-y border-border py-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {snapshot.purpose === "Rent" ? "Monthly rent" : "Asking price"}
                </p>
                <p className="mt-1 text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink tnum">
                  {formatAmountWithUnit(snapshot.price, snapshot.priceUnit)}
                </p>
                <p className="mt-1 text-[12px] text-muted tnum">
                  ≈ {formatPkr(normalized)}
                  {snapshot.purpose === "Rent" ? " per month" : " total"}
                </p>
              </div>
            </div>

            <dl className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <Fact
                icon={Ruler}
                label="Area"
                value={
                  snapshot.area > 0
                    ? `${formatNumberPK(snapshot.area)} ${AREA_UNIT_LABELS[snapshot.areaUnit] ?? snapshot.areaUnit}`
                    : "Not recorded"
                }
              />
              <Fact icon={BedDouble} label="Bedrooms" value={bedrooms || "Not recorded"} />
              <Fact icon={Bath} label="Bathrooms" value={snapshot.bathrooms || "Not recorded"} />
              <Fact icon={Building2} label="Type" value={snapshot.type} />
            </dl>

            <section className="mt-6" aria-labelledby="public-description">
              <h2
                id="public-description"
                className="text-[15px] font-semibold tracking-[-0.01em] text-ink"
              >
                About this property
              </h2>
              {snapshot.description ? (
                <p className="mt-2 whitespace-pre-line text-[13px] leading-6 text-ink-2">
                  {snapshot.description}
                </p>
              ) : (
                <p className="mt-2 text-[13px] leading-6 text-muted">
                  No description was added to this listing.
                </p>
              )}
            </section>

            <section className="mt-6 rounded-card border border-border bg-surface-2/60 p-4">
              <h2 className="text-[13px] font-semibold text-ink">Contact</h2>
              {snapshot.contact ? (
                <div className="mt-1.5 space-y-1 text-[13px] leading-6 text-ink-2">
                  {snapshot.contact.name ? <p>{snapshot.contact.name}</p> : null}
                  {snapshot.contact.phone ? (
                    <a
                      href={`tel:${snapshot.contact.phone.replace(/[^\d+]/g, "")}`}
                      className="inline-flex items-center gap-1.5 font-medium text-accent underline-offset-4 hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      {snapshot.contact.phone}
                    </a>
                  ) : null}
                </div>
              ) : (
                <p className="mt-1.5 text-[12px] leading-5 text-muted">
                  The owner or agent has not published contact details on this
                  link. Use your existing EstateFlow contact channel to follow up.
                </p>
              )}
            </section>

            <p className="mt-5 text-[11px] leading-5 text-muted">
              This is a public snapshot. Owner IDs, private notes, owner
              conditions and internal financial fields are not included.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}

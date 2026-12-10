import Link from "next/link";
import { Link2Off, ShieldCheck } from "lucide-react";

export default function PublicPropertyNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-md rounded-card border border-border bg-surface p-6 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-muted">
          <Link2Off className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-[20px] font-semibold tracking-[-0.02em] text-ink">
          This property link is not active
        </h1>
        <p className="mt-2 text-[13px] leading-6 text-muted">
          The link may have been turned off, replaced, or typed incorrectly.
          Ask the person who shared it for a current link.
        </p>
        <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden="true" />
          EstateFlow never exposes private owner records on public links.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-10 items-center justify-center rounded-field bg-accent px-4 text-sm font-medium text-accent-ink transition-colors hover:bg-accent-hover"
        >
          Go to EstateFlow
        </Link>
      </div>
    </main>
  );
}

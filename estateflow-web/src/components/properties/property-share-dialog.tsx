"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  LockKeyhole,
  Share2,
  ShieldCheck,
} from "lucide-react";

import { describeDataError } from "@/lib/errors";
import {
  buildShareUrl,
  createSharedProperty,
  generateShareToken,
  refreshSharedProperty,
  revokeSharedProperty,
} from "@/lib/share";
import type { PropertyRecord } from "@/lib/types";
import { Badge, Button, InlineNotice, Modal, useToast } from "@/components/ui";

type BusyAction = "create" | "update" | "revoke" | null;

async function copyText(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

export function PropertyShareDialog({
  property,
  open,
  onClose,
}: {
  property: PropertyRecord | null;
  open: boolean;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [token, setToken] = useState("");
  const [showContact, setShowContact] = useState(false);
  const [busy, setBusy] = useState<BusyAction>(null);
  const [error, setError] = useState<string | null>(null);
  const [revokeConfirm, setRevokeConfirm] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !property) return;
    setToken(property.shareEnabled ? property.shareToken : "");
    setShowContact(property.shareShowContact);
    setBusy(null);
    setError(null);
    setRevokeConfirm(false);
    setCopied(false);
  }, [
    open,
    property,
    property?.id,
    property?.shareEnabled,
    property?.shareToken,
    property?.shareShowContact,
  ]);

  if (!property) return null;

  const url = token ? buildShareUrl(token) : "";
  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";
  const contactChanged = showContact !== property.shareShowContact;

  async function handleCreate() {
    if (!property) return;
    setBusy("create");
    setError(null);
    try {
      const nextToken = generateShareToken();
      await createSharedProperty(property, nextToken, showContact);
      setToken(nextToken);
      toast({
        variant: "success",
        title: "Public link created",
        description: "Only the public snapshot is visible to anyone with the link.",
      });
    } catch (createError) {
      setError(describeDataError(createError));
    } finally {
      setBusy(null);
    }
  }

  async function handleUpdate() {
    if (!token || !property) return;
    setBusy("update");
    setError(null);
    try {
      await refreshSharedProperty(token, property.id, property, showContact);
      toast({
        variant: "success",
        title: "Public page updated",
        description: "The public snapshot now reflects the current property details.",
      });
    } catch (updateError) {
      setError(describeDataError(updateError));
    } finally {
      setBusy(null);
    }
  }

  async function handleRevoke() {
    if (!token || !property) return;
    setBusy("revoke");
    setError(null);
    try {
      await revokeSharedProperty(token, property.id);
      setToken("");
      setRevokeConfirm(false);
      toast({
        variant: "success",
        title: "Public link turned off",
        description: "The old link can no longer read this property.",
      });
    } catch (revokeError) {
      setError(describeDataError(revokeError));
    } finally {
      setBusy(null);
    }
  }

  async function handleCopy() {
    if (!url) return;
    try {
      await copyText(url);
      setCopied(true);
      toast({ variant: "success", title: "Link copied" });
      window.setTimeout(() => setCopied(false), 1_800);
    } catch (copyError) {
      setError(describeDataError(copyError));
    }
  }

  async function handleNativeShare() {
    if (!url || !property) return;
    try {
      await navigator.share({
        title: property.name,
        text: `${property.name}${property.location ? ` — ${property.location}` : ""}`,
        url,
      });
    } catch (shareError) {
      if (shareError instanceof Error && shareError.name === "AbortError") return;
      setError(describeDataError(shareError));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Share property"
      description={property.name}
      size="md"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2 rounded-field border border-border bg-surface-2 px-3 py-2.5 text-[12px] leading-5 text-ink-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <p>
            A public link uses a random token. Visitors see only the listing
            snapshot — never your owner ID, private notes, or internal record.
          </p>
        </div>

        {error ? (
          <InlineNotice tone="danger" title="Sharing could not be updated">
            {error}
          </InlineNotice>
        ) : null}

        {!token ? (
          <>
            <div className="flex items-start gap-2 rounded-field border border-border px-3 py-2.5">
              <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              <div>
                <p className="text-[13px] font-medium text-ink">This property is private</p>
                <p className="mt-0.5 text-[12px] leading-5 text-muted">
                  Creating a link is an explicit choice. The link stays active
                  until you turn it off.
                </p>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-field border border-border px-3 py-2.5">
              <input
                type="checkbox"
                checked={showContact}
                onChange={(event) => setShowContact(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-border-strong accent-[var(--accent)]"
              />
              <span>
                <span className="block text-[13px] font-medium text-ink">
                  Show property owner contact on the public page
                </span>
                <span className="mt-0.5 block text-[11px] leading-5 text-muted">
                  Off by default. If enabled, the owner name and phone number
                  recorded on this property are included in the public snapshot.
                </span>
              </span>
            </label>

            <Button
              onClick={() => void handleCreate()}
              loading={busy === "create"}
              icon={<Link2 className="h-4 w-4" aria-hidden="true" />}
              className="w-full sm:w-auto"
            >
              {busy === "create" ? "Creating link…" : "Create public link"}
            </Button>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="success" dot>
                Public link active
              </Badge>
              <span className="text-[11px] text-muted">Anyone with the link can view it</span>
            </div>

            <div>
              <label
                htmlFor="share-property-url"
                className="mb-1.5 block text-[12px] font-medium text-ink"
              >
                Public URL
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="share-property-url"
                  readOnly
                  value={url}
                  onFocus={(event) => event.currentTarget.select()}
                  className="h-10 min-w-0 flex-1 rounded-field border border-border-strong bg-surface px-3 text-[12px] text-ink"
                />
                <Button
                  variant="secondary"
                  onClick={() => void handleCopy()}
                  icon={
                    copied ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )
                  }
                  className="shrink-0"
                >
                  {copied ? "Copied" : "Copy link"}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {canNativeShare ? (
                <Button
                  onClick={() => void handleNativeShare()}
                  icon={<Share2 className="h-4 w-4" aria-hidden="true" />}
                >
                  Share…
                </Button>
              ) : null}
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-field border border-border-strong bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-2"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Preview public page
              </a>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-field border border-border px-3 py-2.5">
              <input
                type="checkbox"
                checked={showContact}
                onChange={(event) => setShowContact(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-border-strong accent-[var(--accent)]"
              />
              <span>
                <span className="block text-[13px] font-medium text-ink">
                  Show property owner contact on the public page
                </span>
                <span className="mt-0.5 block text-[11px] leading-5 text-muted">
                  Turning this off removes contact details the next time the
                  snapshot is updated.
                </span>
              </span>
            </label>

            {contactChanged ? (
              <Button
                variant="secondary"
                onClick={() => void handleUpdate()}
                loading={busy === "update"}
              >
                {busy === "update" ? "Updating…" : "Update public page"}
              </Button>
            ) : null}

            <div className="border-t border-border pt-3">
              {!revokeConfirm ? (
                <button
                  type="button"
                  onClick={() => setRevokeConfirm(true)}
                  className="text-[12px] font-medium text-danger underline-offset-4 hover:underline"
                >
                  Turn off public link
                </button>
              ) : (
                <div className="rounded-field border border-danger/30 bg-danger-soft px-3 py-2.5">
                  <p className="text-[12px] font-medium text-danger">
                    Turn off this public link?
                  </p>
                  <p className="mt-0.5 text-[11px] leading-5 text-danger/90">
                    The URL will stop working immediately. You can create a new
                    link later.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => void handleRevoke()}
                      loading={busy === "revoke"}
                    >
                      Turn off link
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setRevokeConfirm(false)}
                    >
                      Keep link
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

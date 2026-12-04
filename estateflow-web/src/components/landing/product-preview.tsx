"use client";

import { Building2, Check, Filter, LayoutDashboard, Settings2, Users } from "lucide-react";
import { useState } from "react";

const tabs = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "properties", label: "Properties", icon: Building2 },
  { id: "clients", label: "Clients", icon: Users },
  { id: "settings", label: "Settings", icon: Settings2 },
] as const;

type TabId = (typeof tabs)[number]["id"];

const previewPanels: Record<
  TabId,
  { image: string; kicker: string; title: string; caption: string }
> = {
  dashboard: {
    image: "/images/dashboard-preview.jpg",
    kicker: "Sample portfolio",
    title: "At a glance",
    caption: "Illustrative totals. Your signed-in workspace shows live counts.",
  },
  properties: {
    image: "/images/properties-preview.jpg",
    kicker: "Listings",
    title: "Every property",
    caption: "Price, area and status for each record in one place.",
  },
  clients: {
    image: "/images/clients-preview.jpg",
    kicker: "Relationships",
    title: "Every client",
    caption: "Requirements and follow-ups, ready for your next call.",
  },
  settings: {
    image: "/images/settings-preview.jpg",
    kicker: "Your workspace",
    title: "Make it yours",
    caption: "Theme and accent choices are saved for the web account.",
  },
};

export function ProductPreview() {
  const [active, setActive] = useState<TabId>("dashboard");
  const panel = previewPanels[active];
  return (
    <section id="preview" className="landing-preview-section">
      <div className="landing-container">
        <div className="landing-section-heading landing-section-heading-wide">
          <p className="landing-kicker">The workspace</p>
          <h2>Everything you need, without the noise.</h2>
          <p>
            Explore a visual preview of the EstateFlow workspace. It mirrors the real product
            structure; preview values are intentionally labeled.
          </p>
        </div>
        <div className="preview-tabs" role="tablist" aria-label="EstateFlow workspace previews">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active === id}
              onClick={() => setActive(id)}
              className={active === id ? "is-active" : ""}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div className="browser-frame">
          <div className="browser-frame-bar">
            <span className="browser-dot" />
            <span className="browser-dot" />
            <span className="browser-dot" />
            <span className="browser-frame-title">estateflow / {active}</span>
            <span className="browser-frame-status">Preview</span>
          </div>
          <div className="browser-frame-body">
            <aside className="preview-sidebar">
              <div className="preview-sidebar-mark">E</div>
              <div className="preview-sidebar-nav">
                <span className={active === "dashboard" ? "is-active" : ""}>
                  <LayoutDashboard />
                </span>
                <span className={active === "properties" ? "is-active" : ""}>
                  <Building2 />
                </span>
                <span className={active === "clients" ? "is-active" : ""}>
                  <Users />
                </span>
                <span className={active === "settings" ? "is-active" : ""}>
                  <Settings2 />
                </span>
              </div>
            </aside>
            <div className="preview-content">
              <div className="preview-content-top">
                <div>
                  <span className="preview-overline">EstateFlow workspace</span>
                  <h3>{tabs.find((tab) => tab.id === active)?.label}</h3>
                </div>
                <span className="preview-pill">
                  <span />
                  Sample data
                </span>
              </div>
              <div className="preview-grid">
                <div className="preview-panel preview-panel-large">
                  <div className="preview-panel-head">
                    <span>
                      {active === "properties"
                        ? "Property listings"
                        : active === "clients"
                          ? "Client requirements"
                          : active === "settings"
                            ? "Appearance"
                            : "Workspace totals"}
                    </span>
                    <Filter className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <img
                    src="/images/workspace-section.jpg"
                    alt=""
                    className="preview-panel-media"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="preview-row-list">
                    <PreviewRow
                      label={
                        active === "clients"
                          ? "Client needs"
                          : active === "properties"
                            ? "Available listings"
                            : "Property count"
                      }
                    />
                    <PreviewRow
                      label={
                        active === "settings"
                          ? "Theme"
                          : active === "clients"
                            ? "Follow-up status"
                            : "Client count"
                      }
                    />
                    <PreviewRow label={active === "settings" ? "Accent" : "Next move"} />
                  </div>
                </div>
                <div className="preview-panel preview-panel-accent">
                  <img
                    key={active}
                    src={panel.image}
                    alt=""
                    className="preview-panel-photo"
                    loading="lazy"
                    decoding="async"
                  />
                  <Check className="h-5 w-5" aria-hidden="true" />
                  <span>{panel.kicker}</span>
                  <strong>{panel.title}</strong>
                  <small>{panel.caption}</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewRow({ label }: { label: string }) {
  return (
    <div className="preview-row">
      <span>{label}</span>
      <span className="preview-row-value">—</span>
    </div>
  );
}

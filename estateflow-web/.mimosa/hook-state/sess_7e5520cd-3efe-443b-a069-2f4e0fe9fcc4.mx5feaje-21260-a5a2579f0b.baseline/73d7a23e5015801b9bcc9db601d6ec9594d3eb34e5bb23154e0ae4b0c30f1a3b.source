"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, Building2, Check, ChevronDown, ClipboardList, Database, LayoutDashboard, Menu, Network, Play, Search, Settings2, ShieldCheck, Sparkles, UserRound, Users, X } from "lucide-react";
import { useEffect, useState } from "react";

import { EstateFlowLogo } from "@/components/brand/estateflow-logo";
import { ProductPreview } from "@/components/landing/product-preview";
import { useAuth } from "@/lib/auth";

/* Theme toggle for logo-based light/dark themes */
const enableLogoTheme = () => {
  // Apply the logo-derived theme to the root
  const root = document.documentElement;
  root.setAttribute("data-theme", "logo");
  root.setAttribute("data-theme-dark", "logo-dark");
  // Landing-only theme: drop it when this page unmounts so it does not
  // follow the user into the app.
  return () => {
    root.removeAttribute("data-theme");
    root.removeAttribute("data-theme-dark");
  };
};

const workflow = [
  { icon: ClipboardList, title: "Capture the details", text: "Keep each listing, owner detail, budget, and requirement in one reliable record." },
  { icon: Network, title: "Connect the need", text: "See the relationship between properties and clients before the next conversation starts." },
  { icon: ArrowRight, title: "Move work forward", text: "Give your team a clear next action instead of another tab to search through." },
];

const features = [
  { icon: Building2, title: "Property workspace", text: "Track price, area, purpose, location, owner, and status without losing useful detail." },
  { icon: Users, title: "Client follow-up", text: "Keep buyer and renter requirements close to budgets, locations, and status." },
  { icon: Search, title: "Search that stays useful", text: "Move through live records with filters and sorting built around a busy property desk." },
  { icon: Database, title: "Shared records", text: "Work from the same Firebase-backed records across the EstateFlow clients." },
  { icon: Settings2, title: "Comfortable by default", text: "Light, dark, system, and accent preferences for a long working day." },
  { icon: ShieldCheck, title: "A calmer handoff", text: "Turn scattered notes into a shared source of truth your team can act on." },
];

const faqs = [
  ["What is EstateFlow?", "EstateFlow is a property and client management workspace for real-estate teams. It keeps listings, requirements, follow-up, and next actions together."],
  ["Can I use EstateFlow on my phone?", "Yes. EstateFlow is responsive on the web and shares records with the existing desktop, Android, and Flutter experiences."],
  ["What happens when my workspace has no records yet?", "The empty state stays clear and points you to the next useful action, so a blank workspace never feels like a dead end."],
  ["Is my data shared between the apps?", "EstateFlow uses a shared Firebase-backed data layer, so your account can work across supported clients."],
];

const integrations = ["Firebase-backed records", "Web workspace", "Desktop build", "Android client", "Flutter client", "Search and filters"];

export default function RootPage() {
  const { user } = useAuth();
  const appHref = user ? "/dashboard" : "/login";
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => enableLogoTheme(), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <main className="reference-landing">
      <header className={`reference-nav ${scrolled ? "is-scrolled" : ""}`}>
        <div className="reference-nav-inner">
          <EstateFlowLogo variant="full" height={36} href="/" tone="dark" />
          <nav className="reference-links" aria-label="Primary navigation"><a href="#workflow">Workflow</a><a href="#workspace">Workspace</a><a href="#features">Features</a><a href="#pricing">Pricing</a></nav>
          <div className="reference-actions"><Link href="/login" className="reference-signin">Sign in</Link><Link href={appHref} className="reference-primary reference-primary-small"><Sparkles size={14} /> Open workspace</Link></div>
          <button className="reference-menu" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
        <div className={`reference-mobile-menu ${menuOpen ? "is-open" : ""}`}><a href="#workflow" onClick={() => setMenuOpen(false)}>Workflow</a><a href="#workspace" onClick={() => setMenuOpen(false)}>Workspace</a><a href="#features" onClick={() => setMenuOpen(false)}>Features</a><a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a><Link href={appHref} onClick={() => setMenuOpen(false)}>Open workspace <ArrowRight size={15} /></Link></div>
      </header>

      <section className="reference-hero"><div className="reference-hero-orbit reference-hero-orbit-one" /><div className="reference-hero-orbit reference-hero-orbit-two" /><div className="reference-hero-inner"><span className="reference-badge"><Sparkles size={13} /> A clearer property desk</span><h1>Find the next move.<br /><span>Keep it together.</span></h1><p>EstateFlow gives real-estate teams one calm place for properties, clients, and the follow-up that turns conversations into work.</p><div className="reference-hero-actions"><Link href={appHref} className="reference-primary">Open the web app <ArrowRight size={17} /></Link><a href="#workspace" className="reference-secondary"><Play size={16} fill="currentColor" /> See the workspace</a></div><small className="reference-note">Shared across web, desktop, and mobile · Built for the property desk</small></div><div className="reference-hero-preview"><div className="reference-preview-glow" /><DashboardMockup /></div></section>

      <section className="reference-trust" aria-label="EstateFlow workspace capabilities"><span>One workspace for</span>{integrations.map((item) => <span className="reference-trust-item" key={item}><i /><b>{item}</b></span>)}</section>

      <section id="workflow" className="reference-section reference-workflow"><SectionHeading eyebrow="Your workflow" title={<>From first note to <span>next action.</span></>} copy="EstateFlow keeps the working context close, so your team spends less time hunting and more time moving." /><div className="reference-workflow-grid">{workflow.map(({ icon: Icon, title, text }) => <article key={title}><div className="reference-step-icon"><Icon size={20} /></div><h3>{title}</h3><p>{text}</p><ArrowRight className="reference-step-arrow" size={18} /></article>)}</div></section>

      <section id="workspace" className="reference-section reference-workspace"><SectionHeading centered eyebrow="The workspace" title={<>Your desk, without<br /><span>the noise.</span></>} copy="Explore the structure of the EstateFlow workspace before you open it with your own records." /><ProductPreview /></section>

      <section id="features" className="reference-section reference-features"><SectionHeading eyebrow="Made for the property desk" title={<>The detail stays close<br /><span>to the decision.</span></>} copy="Focused tools for the work you already do, shaped into one calm workspace." /><div className="reference-feature-grid">{features.map(({ icon: Icon, title, text }) => <article key={title}><div className="reference-feature-icon"><Icon size={19} /></div><h3>{title}</h3><p>{text}</p><ArrowRight size={17} /></article>)}</div></section>

      <section className="reference-use-cases"><div className="reference-use-cases-inner"><div><SectionHeading eyebrow="Who is EstateFlow for?" title={<>Built around the way<br />property work <span>moves.</span></>} copy="Whether you manage a growing listing book or keep a small team aligned, the workspace stays focused on the next useful action." /><Link href={appHref} className="reference-primary">Try the workspace <ArrowRight size={17} /></Link></div><div className="reference-case-list"><CaseRow icon={Building2} title="Property teams" text="Keep listings useful, searchable, and ready to share." /><CaseRow icon={UserRound} title="Client-focused desks" text="Keep requirements and follow-up beside the right records." /><CaseRow icon={BarChart3} title="Growing operations" text="Give everyone one shared view of what should happen next." /></div></div></section>

      <section id="pricing" className="reference-section reference-pricing"><SectionHeading centered eyebrow="Simple, useful access" title={<>Start with the workspace<br /><span>you need today.</span></>} copy="Choose the level that fits your desk. You can always grow into more structure as the work grows." /><div className="reference-pricing-grid"><PriceCard name="Starter" detail="For a focused personal desk" price="Free" items={["Property records", "Client records", "Search and filters"]} /><PriceCard name="Team" detail="For a shared property desk" price="Coming soon" featured items={["Everything in Starter", "Shared workspace context", "Desktop and mobile access"]} /><PriceCard name="Business" detail="For a growing operation" price="Let's talk" items={["Everything in Team", "Workspace guidance", "Flexible support"]} /></div></section>

      <section className="reference-section reference-faq"><SectionHeading eyebrow="Questions, answered" title={<>Keep the useful<br /><span>part clear.</span></>} /><div className="reference-faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}</div></section>

      <section className="reference-final"><div><span className="reference-eyebrow">Ready when you are</span><h2>Bring the whole property desk <span>into focus.</span></h2><p>Open the workspace when you are ready. Your records, preferences, and next actions are waiting in one place.</p><Link href={appHref} className="reference-primary reference-primary-light">Open the web app <ArrowRight size={17} /></Link></div></section>

      <footer className="reference-footer"><div><EstateFlowLogo variant="full" height={32} href="/" tone="dark" /><p>Find · Manage · Grow</p></div><div><a href="#workflow">Workflow</a><a href="#features">Features</a><a href="#workspace">Workspace</a><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></footer>
    </main>
  );
}

function SectionHeading({ eyebrow, title, copy, centered = false }: { eyebrow: string; title: React.ReactNode; copy?: string; centered?: boolean }) {
  return <div className={`reference-section-heading ${centered ? "reference-centered" : ""}`}><span className="reference-eyebrow">{eyebrow}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</div>;
}

function DashboardMockup() {
  return <div className="reference-browser-shell"><div className="reference-browser-bar"><span /><span /><span /><b>estateflow / dashboard</b><em>Workspace preview</em></div><div className="reference-browser-content"><aside><div className="reference-mini-logo">E</div><LayoutDashboard /><Building2 /><Users /><Settings2 /></aside><div className="reference-dashboard"><div className="reference-dashboard-top"><div><small>EstateFlow workspace</small><h3>Good morning, keep moving.</h3></div><span className="reference-connected"><i /> Firebase connected</span></div><div className="reference-stat-grid"><div><small>Properties</small><strong>—</strong><span>Live records</span></div><div><small>Clients</small><strong>—</strong><span>Live records</span></div><div className="reference-stat-accent"><small>Next move</small><strong>Review active records</strong><ArrowRight size={16} /></div></div><div className="reference-dashboard-lower"><div className="reference-chart"><small>Workspace activity</small><div className="reference-bars"><i /><i /><i /><i /><i /><i /></div></div><div className="reference-checklist"><small>Keep the context close</small><p><Check size={14} /> Property records</p><p><Check size={14} /> Client requirements</p><p><Check size={14} /> Follow-up status</p></div></div></div></div></div>;
}

function CaseRow({ icon: Icon, title, text }: { icon: typeof Building2; title: string; text: string }) {
  return <div><Icon size={19} /><span><b>{title}</b><small>{text}</small></span><ArrowRight size={17} /></div>;
}

function PriceCard({ name, detail, price, items, featured = false }: { name: string; detail: string; price: string; items: string[]; featured?: boolean }) {
  return <article className={`reference-price-card ${featured ? "is-featured" : ""}`}><div><span className="reference-price-name">{name}</span>{featured && <em>Recommended</em>}</div><p>{detail}</p><strong>{price}</strong><span className="reference-price-period">{price === "Free" ? "for your core workspace" : "for your real-estate workflow"}</span><ul>{items.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul><Link href="/signup" className={featured ? "reference-primary" : "reference-secondary"}>Get started <ArrowRight size={16} /></Link></article>;
}

import type { Metadata } from "next";
import { Building2, Database, Filter, ShieldCheck, Smartphone, Users } from "lucide-react";
import { PublicPage, Reveal } from "@/components/public/public-page";
import { ScrollReveal } from "@/components/public/scroll-reveal";

export const metadata: Metadata = { title: "Features", description: "A shared real-estate workspace for properties, clients, and follow-up." };

const items = [
  [Building2, "Property records", "Keep price, area, purpose, location, owner, and status together so every listing has useful context."],
  [Users, "Client requirements", "Capture budgets, preferred locations, requirements, and follow-up status without losing the thread."],
  [Filter, "Search and filters", "Move from a long list to the next useful record with clear search, sorting, and filter controls."],
  [Database, "Firebase workspace", "The web app, desktop build, Android app, and Flutter clients share the same Firebase-backed records."],
  [ShieldCheck, "Honest empty states", "When a capability is not configured or records are empty, EstateFlow says so and gives you a next action."],
  [Smartphone, "Built for every screen", "Use the same calm workspace on a large monitor, a tablet, or a phone without changing your process."],
];

export default function FeaturesPage() { return <PublicPage eyebrow="The toolkit" title="The detail stays close to the decision." intro="EstateFlow is a focused workspace for the records and follow-up that keep a real-estate desk moving.">
  <div className="public-feature-grid">{items.map(([Icon, title, copy], index) => <Reveal key={title as string} className="public-feature-card"><span className="public-feature-number">0{index + 1}</span><span className="public-feature-icon"><Icon className="h-5 w-5" /></span><h2>{title as string}</h2><p>{copy as string}</p></Reveal>)}</div>
  <ScrollReveal><section className="public-callout"><div><p className="landing-kicker">One source of context</p><h2>Move from “where is that?” to “what is next?”</h2><p>Every surface is shaped around the same records, so a property added on desktop is available when you are back at your phone.</p></div><a className="landing-button" href="/login">Open the workspace <span aria-hidden="true">↗</span></a></section></ScrollReveal>
</PublicPage>; }

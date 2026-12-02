import type { Metadata } from "next";
import { ProductPreview } from "@/components/landing/product-preview";
import { PublicPage, Reveal } from "@/components/public/public-page";

export const metadata: Metadata = { title: "Workspace", description: "See how EstateFlow brings property and client work into one workspace." };

export default function WorkspacePage() { return <PublicPage eyebrow="Inside EstateFlow" title="A workspace that makes the next move visible." intro="The web experience keeps the operational view simple: find the record, understand the context, and take the next useful action.">
  <Reveal><ProductPreview /></Reveal>
  <section className="public-story-grid"><div><p className="landing-kicker">Designed for real work</p><h2>Nothing important is hidden behind decoration.</h2></div><div className="public-story-copy"><p>EstateFlow is deliberately honest about its data. When your Firebase workspace is empty, you see an empty workspace—not fake numbers pretending to be progress.</p><p>The same principle shapes properties, clients, settings, and downloads: clear labels, visible status, and actions that say what they do.</p></div></section>
</PublicPage>; }

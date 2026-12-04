"use client";

import { motion } from "motion/react";

import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";

export function PublicPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: React.ReactNode }) {
  return <div className="public-page">
    <SiteHeader />
    <main id="main-content">
      <motion.section className="public-hero" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65, ease: [.2, .8, .2, 1] }}><div className="landing-container"><p className="landing-kicker"><span />{eyebrow}</p><h1>{title}</h1><p className="public-hero-intro">{intro}</p></div></motion.section>
      <div className="landing-container public-content">{children}</div>
    </main>
    <SiteFooter />
  </div>;
}

export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .16 }} transition={{ duration: .55, ease: [.2, .8, .2, 1] }}>{children}</motion.div>;
}

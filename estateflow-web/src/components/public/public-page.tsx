"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import { useState } from "react";

import { EstateFlowLogo } from "@/components/brand/estateflow-logo";
import { useAuth } from "@/lib/auth";

export function PublicPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: React.ReactNode }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const appHref = user ? "/dashboard" : "/login";
  return <main className="public-page">
    <header className="public-nav"><div className="landing-container public-nav-inner"><EstateFlowLogo variant="full" height={36} href="/" tone="dark" /><nav className="public-nav-links"><Link href="/features">Features</Link><Link href="/workspace">Workspace</Link><Link href="/downloads">Downloads</Link><Link href="/about">About</Link><Link href="/contact">Contact</Link></nav><div className="public-nav-actions"><Link href="/login" className="public-signin">Sign in</Link><Link href={appHref} className="landing-button landing-button-small">Open web app <ArrowRight className="h-4 w-4" /></Link></div><button className="public-menu-button" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></div>{open && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="public-mobile-menu"><Link href="/features" onClick={() => setOpen(false)}>Features</Link><Link href="/workspace" onClick={() => setOpen(false)}>Workspace</Link><Link href="/downloads" onClick={() => setOpen(false)}>Downloads</Link><Link href="/about" onClick={() => setOpen(false)}>About</Link><Link href="/contact" onClick={() => setOpen(false)}>Contact</Link><Link href={appHref} onClick={() => setOpen(false)}>Open web app <ArrowRight className="h-4 w-4" /></Link></motion.div>}</header>
    <motion.section className="public-hero" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65, ease: [.2, .8, .2, 1] }}><div className="landing-container"><p className="landing-kicker"><span />{eyebrow}</p><h1>{title}</h1><p className="public-hero-intro">{intro}</p></div></motion.section>
    <div className="landing-container public-content">{children}</div>
    <footer className="public-footer"><div className="landing-container public-footer-inner"><div><EstateFlowLogo variant="full" height={32} href="/" tone="dark" /><p>Find <span>•</span> Manage <span>•</span> Grow</p></div><div className="public-footer-links"><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href={appHref}>Open app</Link></div></div></footer>
  </main>;
}

export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .16 }} transition={{ duration: .55, ease: [.2, .8, .2, 1] }}>{children}</motion.div>;
}

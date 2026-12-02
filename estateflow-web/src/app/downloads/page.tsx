import type { Metadata } from "next";
import { ArrowDownToLine, Monitor, Smartphone } from "lucide-react";
import { PublicPage, Reveal } from "@/components/public/public-page";

export const metadata: Metadata = { title: "Downloads", description: "Download EstateFlow for desktop or Android." };

export default function DownloadsPage() { return <PublicPage eyebrow="Wherever work starts" title="Bring the workspace with you." intro="Use EstateFlow in the browser, on a desktop, or on Android. Your Firebase-backed account remains the shared source of truth.">
  <div className="public-download-grid"><Reveal><Download icon={Monitor} title="Desktop app" detail="Windows and Linux package" href="/api/downloads/desktop" /><p className="public-download-note">Use the desktop build for a larger property desk and keyboard-first work.</p></Reveal><Reveal><Download icon={Smartphone} title="Android app" detail="APK for Android devices" href="/api/downloads/android" /><p className="public-download-note">Keep client notes and property context close when you are away from your desk.</p></Reveal></div>
  <section className="public-callout compact"><div><p className="landing-kicker">Already have an account?</p><h2>Open the web app instantly.</h2></div><a className="landing-button" href="/login">Sign in <ArrowDownToLine className="h-4 w-4" /></a></section>
</PublicPage>; }

function Download({ icon: Icon, title, detail, href }: { icon: typeof Monitor; title: string; detail: string; href: string }) { return <a href={href} className="public-download-card"><span className="public-feature-icon"><Icon className="h-5 w-5" /></span><span><strong>{title}</strong><small>{detail}</small></span><ArrowDownToLine className="h-4 w-4" /></a>; }

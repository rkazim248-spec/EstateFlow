import type { Metadata } from "next";
import { PublicPage } from "@/components/public/public-page";
import { ContactForm } from "@/components/public/contact-form";

export const metadata: Metadata = { title: "Contact", description: "Contact the EstateFlow team." };

export default function ContactPage() {
  return <PublicPage eyebrow="Get in touch" title="Tell us what would make the desk better." intro="Questions about EstateFlow, the shared Firebase workspace, or the desktop and mobile builds? Send a note and we’ll point you in the right direction.">
    <ContactForm />
  </PublicPage>;
}

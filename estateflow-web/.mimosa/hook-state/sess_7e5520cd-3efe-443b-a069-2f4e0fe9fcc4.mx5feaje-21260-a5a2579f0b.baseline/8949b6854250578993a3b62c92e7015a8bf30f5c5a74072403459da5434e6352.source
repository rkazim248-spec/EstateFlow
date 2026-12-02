"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ScrollReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(element, { clipPath: "inset(0 0 12% 0)", opacity: 0 }, { clipPath: "inset(0 0 0% 0)", opacity: 1, duration: .9, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 82%", once: true } });
    }, element);
    return () => ctx.revert();
  }, []);
  return <div ref={ref}>{children}</div>;
}

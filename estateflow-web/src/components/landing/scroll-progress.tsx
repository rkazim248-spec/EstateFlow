"use client";

import { useEffect, useState } from "react";

const sections = ["top", "workflow", "features", "preview", "downloads"];

export function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("top");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.documentElement;
      const max = root.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0);
      const current = sections.reduce((found, id) => {
        const node = document.getElementById(id);
        if (node && node.getBoundingClientRect().top <= window.innerHeight * 0.38) return id;
        return found;
      }, "top");
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (frame) window.cancelAnimationFrame(frame); };
  }, []);

  return <>
    <div className="landing-progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
    <div className="landing-section-nav" aria-label="Page sections">
      {sections.map((id) => <a key={id} href={id === "top" ? "#top" : `#${id}`} className={active === id ? "is-active" : ""} aria-label={`Go to ${id} section`}><span /></a>)}
    </div>
  </>;
}

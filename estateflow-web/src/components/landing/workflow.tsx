"use client";

import { ArrowRight, Building2, Check, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const stages = [
  { title: "Capture properties", body: "Keep the listing details that drive the next conversation: purpose, price, location, area, owner, and status.", icon: Building2, marker: "Properties" },
  { title: "Understand client needs", body: "Read buyer and renter requirements beside their budget, location, intent, and follow-up status.", icon: Users, marker: "Clients" },
  { title: "Take the next action", body: "Move from context to action with a focused view of what needs your attention next.", icon: Check, marker: "Next move" },
];

export function Workflow() {
  const [active, setActive] = useState(0);
  const refs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) setActive(Number(entry.target.getAttribute("data-stage"))); }), { rootMargin: "-35% 0px -45%", threshold: 0.01 });
    refs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const stage = stages[active];
  const Icon = stage.icon;
  return <section id="workflow" className="landing-workflow"><div className="landing-container"><div className="landing-section-heading"><p className="landing-kicker">A calmer operating rhythm</p><h2>From property detail to the next action.</h2><p>EstateFlow keeps the workflow visible without turning your day into a spreadsheet.</p></div><div className="workflow-layout"><div className="workflow-steps">{stages.map((item, index) => { const StepIcon = item.icon; return <article key={item.title} data-stage={index} ref={(node) => { refs.current[index] = node; }} className={`workflow-step ${active === index ? "is-active" : ""}`}><div className="workflow-step-index">0{index + 1}</div><div className="workflow-step-copy"><div className="workflow-step-title"><StepIcon className="h-5 w-5" aria-hidden="true" /><h3>{item.title}</h3></div><p>{item.body}</p></div><ArrowRight className="workflow-step-arrow" aria-hidden="true" /></article>; })}</div><div className="workflow-stage" aria-live="polite"><div className="workflow-stage-glow" /><div className="workflow-stage-top"><span>Workspace preview</span><span>Preview data</span></div><div className="workflow-stage-icon"><Icon className="h-7 w-7" aria-hidden="true" /></div><p className="workflow-stage-marker">{stage.marker}</p><h3>{stage.title}</h3><p>{stage.body}</p><div className="workflow-stage-line"><span /><span /><span /></div></div></div></div></section>;
}

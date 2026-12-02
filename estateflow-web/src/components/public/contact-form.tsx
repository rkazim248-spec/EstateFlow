"use client";

import { animated, useSpring } from "@react-spring/web";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { useState } from "react";
import { Reveal } from "@/components/public/public-page";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [parent] = useAutoAnimate();
  const spring = useSpring({ opacity: sent ? 1 : .92, transform: sent ? "translateY(0px)" : "translateY(4px)" });
  return <div className="contact-grid"><Reveal><animated.div style={spring} className="contact-aside"><p className="landing-kicker">Contact</p><h2>One clear message is enough.</h2><p>For account access, product questions, or deployment support, include the workspace and platform you are using.</p><div className="contact-detail"><span>Email</span><a href="mailto:hello@estateflow.app">hello@estateflow.app</a></div><div className="contact-detail"><span>Response</span><strong>Usually within two working days</strong></div></animated.div></Reveal><Reveal><form className="contact-form" ref={parent} onSubmit={(event) => { event.preventDefault(); setSent(true); }}><label>Name<input name="name" required autoComplete="name" /></label><label>Email<input name="email" type="email" required autoComplete="email" /></label><label>How can we help?<select name="topic" defaultValue="product"><option value="product">Product question</option><option value="account">Account access</option><option value="feedback">Feedback</option><option value="other">Something else</option></select></label><label>Message<textarea name="message" required rows={6} /></label><button className="landing-button" type="submit">{sent ? "Message ready to send" : "Prepare message"}</button>{sent && <p className="form-success">Thanks — your message is ready. Please email it to hello@estateflow.app so it reaches the team.</p>}</form></Reveal></div>;
}

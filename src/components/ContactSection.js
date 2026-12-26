"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { email, Socials } from "./Brand";

export default function ContactSection() {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [copy, setCopy] = useState("");
  const [draft, setDraft] = useState("");

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(email);
      setCopy("Email copied");
    } catch {
      setCopy("Select the address to copy it.");
    }
    setTimeout(() => setCopy(""), 3000);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        if (response.status === 400) {
          setError(result.error);
          setStatus("error");
          return;
        }
        throw new Error();
      }
      form.reset();
      setStatus("sent");
    } catch {
      setDraft(`mailto:${email}?subject=${encodeURIComponent(`Portfolio inquiry from ${data.name}`)}&body=${encodeURIComponent(`${data.message}\n\n${data.name}\n${data.email}`)}`);
      setStatus("unavailable");
    }
  }

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap contact-inner">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title">Let’s talk<span>.</span></h2>
          <p className="contact-note">Have a project in mind or a role to discuss? Tell me a little about it and I’ll get back to you by email.</p>
          <div className="email">
            <a href={`mailto:${email}`}>{email}</a>
            <button type="button" onClick={copyAddress} aria-label="Copy email address">
              {copy === "Email copied" ? <Check size={18} /> : <Copy size={18} />}
            </button>
            <span role="status">{copy}</span>
          </div>
          <Socials />
        </div>
        <form onSubmit={handleSubmit} onInput={() => { if (status !== "sending") setStatus("idle"); }}>
          <label hidden>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <label>Name
            <input type="text" name="name" required maxLength={100} autoComplete="name" placeholder="Your name" />
          </label>
          <label>Email
            <input type="email" name="email" required maxLength={200} autoComplete="email" placeholder="you@example.com" />
          </label>
          <label className="message">Message
            <textarea name="message" required minLength={5} maxLength={2000} rows={5} placeholder="What would you like to build?" />
          </label>
          <button type="submit" disabled={status === "sending"} className="button primary">
            {status === "sending" ? "Sending…" : "Send message"} <ArrowUpRight size={19} />
          </button>
          <p role="status" className="response">
            {status === "sent" && "Thanks for reaching out! Your message has been sent."}
            {status === "error" && error}
            {status === "unavailable" && <>The form couldn’t deliver your message. <a href={draft}>Open your draft in your email app <ArrowUpRight size={15} /></a></>}
          </p>
        </form>
      </div>
    </section>
  );
}

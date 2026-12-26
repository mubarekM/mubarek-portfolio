"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Moon, Pause, Play, Sun, X } from "lucide-react";
import { Logo } from "./Brand";

const sections = ["Home", "Projects", "Teaching", "About", "Experience"];

function toggleSetting(setting, value, fallback) {
  const root = document.documentElement;
  const next = root.dataset[setting] === value ? fallback : value;
  root.dataset[setting] = next;
  try {
    localStorage.setItem(setting, next);
  } catch {
    // The preference still works in the current tab if storage is disabled.
  }
}

export function MotionToggle() {
  return (
    <button type="button" className="motion-toggle icon-button" onClick={() => toggleSetting("motion", "paused", "playing")}>
      <span className="pause"><Pause size={16} /><span className="sr-only">Pause animations</span></span>
      <span className="play"><Play size={16} /><span className="sr-only">Resume animations</span></span>
    </button>
  );
}

export default function Header() {
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const header = useRef(null);

  useEffect(() => {
    const elements = [...document.querySelectorAll("main > section[id]")];
    const update = () => {
      setScrolled(window.scrollY > 32);
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const visible = elements.findLast((el) => el.getBoundingClientRect().top <= Math.max(80, window.innerHeight * 0.4));
      setActive(atEnd ? "contact" : visible?.id || "home");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const outside = (event) => {
      if (!header.current.contains(event.target)) setOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        menu.current.focus();
      }
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  return (
    <header ref={header} className={`header${scrolled ? " scrolled" : ""}${open ? " open" : ""}`}
      onClick={(event) => { if (event.target.closest("a")) setOpen(false); }}>
      <div className="wrap header-inner">
        <Logo />
        <div className="header-actions">
          <button className="icon-button theme-button" type="button" onClick={() => toggleSetting("theme", "light", "dark")}>
            <span className="sun"><Sun size={20} /><span className="sr-only">Use light theme</span></span>
            <span className="moon"><Moon size={20} /><span className="sr-only">Use dark theme</span></span>
          </button>
          <a className="button header-contact" href="#contact" aria-current={active === "contact" ? "location" : undefined}>
            Let’s talk <ArrowUpRight size={18} />
          </a>
          <button className="icon-button menu-button" ref={menu} aria-label={open ? "Close menu" : "Open menu"}
            aria-controls="primary-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="primary-navigation" aria-label="Main navigation">
          {sections.map((label) => {
            const id = label.toLowerCase();
            return <a key={label} href={`#${id}`} aria-current={active === id ? "location" : undefined}>{label}</a>;
          })}
        </nav>
      </div>
    </header>
  );
}

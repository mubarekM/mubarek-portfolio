import Image from "next/image";
import { ArrowDown, ArrowUp, Download } from "lucide-react";
import Header, { MotionToggle } from "@/components/Header";
import { Logo, Socials } from "@/components/Brand";
import Artwork from "@/components/Artwork";
import ContactSection from "@/components/ContactSection";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";

function Intro() {
  return (
    <section id="home" className="hero" aria-labelledby="name">
      <div className="wrap hero-inner">
        <div className="intro">
          <div className="availability"><span />Open to opportunities</div>
          <h1 id="name">Mubarek <span>Mustefa.</span></h1>
          <p className="role">Full-Stack <span>&amp;</span> AI Developer</p>
          <p className="intro-text">
            I build tools for learning, from an AI coding assistant to a solar system you can spin.
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#projects">View projects <ArrowDown size={19} /></a>
            <a className="button" href="/Mubarek-Mustefa-CV.pdf" download>Download CV <Download size={18} /></a>
          </div>
          <Socials withEmail />
        </div>
        <Artwork />
        <div className="hero-base">
          <a href="#projects" className="scroll-link">
            <span className="scroll-mouse" aria-hidden="true" /> Scroll to explore
          </a>
          <MotionToggle />
        </div>
      </div>
    </section>
  );
}

const tools = [
  { label: "Frontend", stack: "JavaScript, React, Next.js, HTML, CSS, Tailwind CSS" },
  { label: "Backend", stack: "Node.js, Express, REST APIs, JWT, Supabase" },
  { label: "Data & AI", stack: "PostgreSQL, MySQL, MongoDB, Gemini API, vector search" },
];

function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="wrap about-inner">
        <div className="portrait">
          <Image src="/mubarek.webp" width={696} height={870} alt="Mubarek Mustefa" unoptimized />
        </div>
        <div>
          <p className="eyebrow">About me</p>
          <h2 id="about-title">Hi, I’m Mubarek<span>.</span></h2>
          <p className="bio">
            I’m a full-stack developer studying IT and computer science at Kotebe University of Education.
            A lot of my work starts with a question from the classroom: how could I make this easier to understand?
          </p>
          <p className="bio">
            Sometimes that means building a globe you can turn with a fingertip. Other times it means helping
            someone find an answer buried in a forum, even if they use different words.
          </p>
          <dl className="stack">
            {tools.map(({ label, stack }) => <div key={label}><dt>{label}</dt><dd>{stack}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#projects">Skip to projects</a>
      <Header />
      <main>
        <Intro />
        <Projects />
        <About />
        <Experience />
        <ContactSection />
      </main>
      <footer className="wrap footer">
        <Logo />
        <p>© 2026 Mubarek Mustefa</p>
        <a href="#home">Back to top <ArrowUp size={16} /></a>
      </footer>
    </>
  );
}

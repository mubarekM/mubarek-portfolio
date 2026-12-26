import Image from "next/image";
import { ArrowDown, ArrowDownRight, ArrowUp, Download } from "lucide-react";
import Header, { MotionToggle } from "@/components/Header";
import { github, linkedIn, Logo, Socials } from "@/components/Brand";
import Artwork from "@/components/Artwork";
import ContactSection from "@/components/ContactSection";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import GravityLab from "@/components/GravityLab";
import LocalTime from "@/components/LocalTime";

const profile = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: "https://mubarek-codes.vercel.app/",
  mainEntity: {
    "@type": "Person",
    name: "Mubarek Mustefa Muhammadhussien",
    alternateName: "Mubarek Mustefa",
    image: "https://mubarek-codes.vercel.app/mubarek.webp",
    jobTitle: ["Full-Stack & AI Developer", "Online Language Tutor"],
    homeLocation: { "@type": "City", name: "Addis Ababa, Ethiopia" },
    affiliation: { "@type": "CollegeOrUniversity", name: "Kotebe University of Education" },
    knowsLanguage: ["Afaan Oromo", "Amharic", "English"],
    sameAs: [github, linkedIn],
  },
};

function Intro() {
  return (
    <section id="home" className="hero" aria-labelledby="name">
      <div className="wrap hero-inner">
        <div className="intro">
          <div className="availability"><span />Open to opportunities</div>
          <h1 id="name">Mubarek <span>Mustefa.</span></h1>
          <p className="role">Full-Stack <span>&amp;</span> AI Developer</p>
          <p className="intro-text">
            I build learning tools and teach in Addis Ababa.{" "}
            <a className="lab-link" href="#teaching">Try my gravity lab <ArrowDownRight size={17} /></a>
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
  { label: "Frontend", stack: "JavaScript, React, Next.js, Three.js, HTML, CSS, Tailwind CSS" },
  { label: "Backend", stack: "Node.js, Express, REST APIs, JWT, Supabase" },
  { label: "Data & AI", stack: "PostgreSQL, MySQL, MongoDB, Gemini API, vector search" },
  { label: "Languages", stack: "Afaan Oromo (mother tongue), Amharic (native), English (C1)" },
];

function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="wrap about-inner">
        <div className="portrait">
          <Image src="/mubarek.webp" width={696} height={870} alt="Mubarek Mustefa Muhammadhussien" unoptimized />
          <LocalTime />
        </div>
        <div>
          <h2 id="about-title">About me<span>.</span></h2>
          <p className="bio">
            I’m Mubarek Mustefa Muhammadhussien. I started teaching in Robe in 2023, working with
            groups of 50–70 students. Today I tutor online and teach spoken English and reading
            at Kotebe University of Education.
          </p>
          <p className="bio">
            In class, I give students a chance to try something and get feedback right away.
            I built that same rhythm into C++ Study Hub, where each practice question comes
            with an explanation.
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(profile).replace(/</g, "\\u003c"),
      }} />
      <a className="skip-link" href="#projects">Skip to projects</a>
      <Header />
      <main>
        <Intro />
        <Projects />
        <GravityLab />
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

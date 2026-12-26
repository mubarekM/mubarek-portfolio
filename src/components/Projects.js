"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, ArrowRight, X } from "lucide-react";
import { github, GitHubIcon } from "./Brand";
import { projects } from "./projects-data";

const filters = ["All", "Full-stack", "AI", "Interactive"];

function tiltPreview(event) {
  if (event.pointerType !== "mouse") return;
  const card = event.currentTarget;
  const { top, left, width, height } = card.getBoundingClientRect();
  card.style.setProperty("--rx", `${(0.5 - (event.clientY - top) / height) * 9}deg`);
  card.style.setProperty("--ry", `${((event.clientX - left) / width - 0.5) * 10}deg`);
}

function Preview({ project }) {
  return (
    <div className="preview" style={{ "--tint": project.color }}>
      <Image src={`/projects/${project.id}.png`} alt={`${project.title} website`} width={1280} height={720}
        sizes="(max-width: 760px) 80vw, (max-width: 1460px) 40vw, 540px" />
    </div>
  );
}

function Links({ project }) {
  return (
    <div className="project-links">
      <a href={project.live} aria-label={`Live demo of ${project.title}`} target="_blank" rel="noreferrer">
        Live demo <ArrowUpRight size={17} />
      </a>
      <a href={`${github}/${project.repo}`} aria-label={`${project.title} on GitHub`} target="_blank" rel="noreferrer">
        <GitHubIcon size={17} /> GitHub
      </a>
    </div>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState("All");
  const [index, setIndex] = useState(null);
  const dialog = useRef(null);
  const visible = projects.filter((p) => filter === "All" || p.categories.includes(filter));
  const selected = visible[index];

  function showProject(nextIndex) {
    setIndex((nextIndex + visible.length) % visible.length);
    if (!dialog.current.open) dialog.current.showModal();
    dialog.current.scrollTop = 0;
  }

  function onDialogKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showProject(index + (event.key === "ArrowLeft" ? -1 : 1));
  }

  return (
    <section className="section projects" id="projects" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="section-title">
          <h2 id="projects-title">Selected projects<span>.</span></h2>
          <div className="filters" role="group" aria-label="Filter projects">
            {filters.map((label) => (
              <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{visible.length} projects shown</p>
        <div className="project-grid">
          {visible.map((project, i) => (
            <article key={project.id} className="project" onPointerMove={tiltPreview}>
              <Preview project={project} />
              <div className="project-heading">
                <h3>
                  <button onClick={() => showProject(i)} aria-haspopup="dialog">
                    {project.title}<span className="sr-only"> project details</span>
                    <ArrowRight size={21} />
                  </button>
                </h3>
              </div>
              <p>{project.description}</p>
              <Links project={project} />
            </article>
          ))}
        </div>
        <a href={`${github}?tab=repositories`} className="button more-work" target="_blank" rel="noreferrer">
          <GitHubIcon size={19} /> All repositories <ArrowUpRight size={17} />
        </a>
      </div>
      <dialog ref={dialog} className="project-dialog" aria-labelledby="detail-title"
        onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}
        onKeyDown={onDialogKey}
        onClose={() => setIndex(null)}>
        <div className="dialog-inner">
          <div className="dialog-toolbar">
            <button type="button" className="icon-button close-dialog" onClick={() => dialog.current.close()}
              aria-label="Close project details"><X size={20} /></button>
            <div className="dialog-pager">
              <button type="button" aria-label="Previous project" onClick={() => showProject(index - 1)}>
                <ArrowLeft size={17} />
              </button>
              <span aria-live="polite">
                {index + 1} / {visible.length}<span className="sr-only"> {selected?.title}</span>
              </span>
              <button type="button" aria-label="Next project" onClick={() => showProject(index + 1)}>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
          {selected && (
            <>
              <Preview key={selected.id} project={selected} />
              <div className="detail-copy">
                <p className="eyebrow">{selected.kind}</p>
                <h3 id="detail-title">{selected.title}</h3>
                {selected.details.map((text) => <p key={text}>{text}</p>)}
                <ul aria-label="Technologies">{selected.stack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
                <Links project={selected} />
              </div>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}

import { GraduationCap, CodeXml } from "lucide-react";

const experience = [
  {
    dates: "Oct 2025 – Present",
    title: "IT & Computer Science",
    place: "Kotebe University of Education",
    description: "I’m in my third year of a Bachelor of Education. I build web apps with classmates and write proposals for student initiatives like the Kotebe English Hub.",
    icon: <GraduationCap />,
  },
  {
    dates: "Mar – Jul 2026",
    title: "AI-Powered Full-Stack Development",
    place: "Evangadi Tech",
    description: "I graduated from the full-stack program after building a movie catalog, a coding assistant, and a community Q&A forum. I worked with React, Express, authentication, databases, and AI APIs.",
    icon: <CodeXml />,
  },
];

export default function Experience() {
  return (
    <section className="section experience" id="experience" aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title">Experience &amp; education<span>.</span></h2>
        <ol>
          {experience.map(({ dates, title, place, description, icon }) => (
            <li key={place}>
              <div className="time">{icon}{dates}</div>
              <div><h3>{title}</h3><p className="place">{place}</p></div>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

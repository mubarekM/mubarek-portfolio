import {
  Award, BookOpen, ChevronDown, Cloud, CodeXml, GraduationCap, MonitorPlay, Presentation,
} from "lucide-react";

const teaching = [
  {
    dates: "Present",
    title: "Online language tutor",
    place: "Private lessons · Zoom & Google Meet",
    description: "I check each learner’s level and goals, then plan short activities, guided practice and quizzes with immediate feedback.",
    icon: <MonitorPlay />,
  },
  {
    dates: "Present",
    title: "Volunteer English teacher",
    place: "Kotebe University of Education",
    description: "I use dialogues and short reading passages to help university students practice spoken English, from beginner to advanced level.",
    icon: <BookOpen />,
  },
  {
    dates: "Summers 2023–2026",
    title: "Supervisor & volunteer teacher",
    place: "Robe Muslim Students Education Center",
    description: "I supervised summer programs for 50–70 students and taught math, English, physics, chemistry and biology across six grade levels.",
    icon: <Presentation />,
  },
];

const education = [
  {
    dates: "2023 – Present",
    title: "BEd in Information Technology",
    place: "Kotebe University of Education",
    description: "I’m in my fourth year, with graduation expected in June 2027. My coursework includes software engineering, educational psychology and human–computer interaction.",
    icon: <GraduationCap />,
  },
  {
    dates: "Mar – Jul 2026",
    title: "AI-powered full-stack development",
    place: "Evangadi Tech",
    description: "I built a movie catalog, a coding assistant and a Q&A forum while learning React, Express, authentication, databases and AI integration.",
    icon: <CodeXml />,
  },
  {
    dates: "Aug 2025 – Present",
    title: "Cloud Computing Practitioner",
    place: "ALX",
    description: "I’m studying cloud computing fundamentals alongside my degree and web development work.",
    icon: <Cloud />,
  },
];

function Timeline({ title, entries }) {
  return (
    <div>
      <h3>{title}</h3>
      <ol>
        {entries.map(({ dates, title, place, description, icon }) => (
          <li key={title}>
            <span className="timeline-icon">{icon}</span>
            <p className="timeline-date">{dates}</p>
            <h4>{title}</h4>
            <p className="place">{place}</p>
            <p className="timeline-copy">{description}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Experience() {
  return (
    <section className="section experience" id="experience" aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title">Experience &amp; education<span>.</span></h2>
        <div className="timelines">
          <Timeline title="Teaching" entries={teaching} />
          <Timeline title="Education & training" entries={education} />
        </div>
        <details className="credentials">
          <summary><Award size={23} /> Certificates &amp; recognition <ChevronDown size={20} /></summary>
          <dl>
            <div>
              <dt>Advanced English · C1</dt>
              <dd>Firansibekan American English Academy, Robe. I completed the four-year program in 2024.</dd>
            </div>
            <div>
              <dt>Online tutor training</dt>
              <dd>I passed Evangadi Tutoring’s assessment on teaching children online with Zoom.</dd>
            </div>
            <div>
              <dt>Volunteer service · 2026</dt>
              <dd>Three certificates of appreciation from the Robe Muslim Students Education Center,
                Robe Town Education Office and Baha Biftuu Kebele Administration.</dd>
            </div>
          </dl>
        </details>
      </div>
    </section>
  );
}

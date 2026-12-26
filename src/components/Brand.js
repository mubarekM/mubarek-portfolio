import { Mail, Send } from "lucide-react";

export const github = "https://github.com/mubarekM";
export const linkedIn = "https://www.linkedin.com/in/mubarek-mustefa-2a455137a";
export const email = "mubarekalx@gmail.com";

export function Logo() {
  return (
    <a href="#home" className="logo" aria-label="Mubarek Mustefa home">
      <svg width="72" height="40" viewBox="0 0 72 40" fill="currentColor" aria-hidden="true">
        <path d="M0 35 8.5 5h7l4 15L31.4 5h7.4l-8.5 30h-8l4.4-15.4-10.6 13-3.6-13L8 35Z"/>
        <path d="M33 35 41.5 5h7l4 15L64.4 5h7.4l-8.5 30h-8l4.4-15.4-10.6 13-3.6-13L41 35Z" fill="var(--accent)"/>
      </svg>
    </a>
  );
}

export function GitHubIcon({ size = 22 }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" width={size} height={size} aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.18-.52-.33-1.38.08-2.09 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.74-3.65 3.92.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="23" height="23" aria-hidden="true">
      <path fillRule="evenodd" d="M3.6 1.5h16.8a2.1 2.1 0 0 1 2.1 2.1v16.8a2.1 2.1 0 0 1-2.1 2.1H3.6a2.1 2.1 0 0 1-2.1-2.1V3.6a2.1 2.1 0 0 1 2.1-2.1ZM5 9.4h3v9.8H5V9.4Zm1.5-4.9a1.76 1.76 0 1 0 0 3.52 1.76 1.76 0 0 0 0-3.52Zm3.5 4.9h2.92v1.35h.04a3.24 3.24 0 0 1 2.92-1.59c3.12 0 3.7 2.03 3.7 4.69v5.35h-3.06v-4.74c0-1.12-.02-2.59-1.59-2.59-1.6 0-1.85 1.24-1.85 2.51v4.82H10V9.4Z"/>
    </svg>
  );
}

const socials = [
  { title: "GitHub", url: github, icon: <GitHubIcon /> },
  { title: "LinkedIn", url: linkedIn, icon: <LinkedInIcon /> },
  { title: "Telegram", url: "https://t.me/Frm0to1", icon: <Send size={22} /> },
];

export function Socials({ withEmail = false }) {
  return (
    <div className="socials">
      {socials.map(({ title, url, icon }) => (
        <a key={title} href={url} target="_blank" rel="noreferrer" aria-label={title} title={title}>{icon}</a>
      ))}
      {withEmail && <a href={`mailto:${email}`} aria-label="Email Mubarek" title="Email"><Mail size={23} /></a>}
    </div>
  );
}

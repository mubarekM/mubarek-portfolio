import localFont from "next/font/local";
import "@fontsource/caveat/latin-500.css";
import "./globals.css";

const sans = localFont({
  src: "../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000",
  display: "swap",
});

const title = "Mubarek Mustefa — Full-Stack & AI Developer";
const description =
  "Explore Mubarek Mustefa’s work in full-stack development, interactive 3D and AI, from a solar system explorer to a coding forum with semantic search.";

export const metadata = {
  metadataBase: new URL("https://mubarek-codes.vercel.app"),
  title,
  description,
  alternates: { canonical: "/" },
  authors: [{ name: "Mubarek Mustefa" }],
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Mubarek Mustefa",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            const root = document.documentElement;
            if (localStorage.getItem('theme') === 'light') root.dataset.theme = 'light';
            if (localStorage.getItem('motion') === 'paused') root.dataset.motion = 'paused';
          } catch {}
        ` }} />
      </head>
      <body className={sans.className}>{children}</body>
    </html>
  );
}

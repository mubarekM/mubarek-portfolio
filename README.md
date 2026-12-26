# Mubarek Mustefa · Portfolio

[mubarek-codes.vercel.app](https://mubarek-codes.vercel.app) — a Next.js portfolio with six project walkthroughs, a downloadable CV, a contact form, and an interactive Three.js character.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev` and open [localhost:3000](http://localhost:3000).
Run `npm run lint` and `npm run build` before deploying. `npm start` serves the production build.

## Content and artwork

- Edit project text, categories and links in `src/components/projects-data.js`. Place a 16:9 screenshot named `<id>.png` in `public/projects/`.
- Update the introduction and skills in `src/app/page.js`, education in `src/components/Experience.js`, and contact links in `src/components/Brand.js`.
- The CV is `public/Mubarek-Mustefa-CV.pdf`. The social preview is `src/app/opengraph-image.png`.
- `src/components/robot/model.js` builds the character. `scene.js` handles lighting, animation and controls. The page shows `public/companion.webp` until hover, touch or keyboard focus loads the 3D renderer. The poster stays visible on browsers without WebGL 2.

Click the character or press Enter to spin it. Drag horizontally or use the arrow keys to choose a direction. The pause button stops automatic motion. The site respects the operating system’s reduced-motion preference.

## Contact form

Set `DATABASE_URL` in `.env.local` to a PostgreSQL connection string for local testing. The existing deployment uses the same variable. The database role needs permission to insert into `public.contact_messages` (`name`, `email`, `message`).

The contact route stores submissions in PostgreSQL. If storage is unavailable, the form keeps the visitor’s text and offers to open a prefilled email draft. The email link and copy button work independently of the database.

# saivikas.work: 350 milliseconds

The site takes place inside the pause before a phone agent answers. Every page is a moment held still in that pause.

React and Vite, pre-rendered to static HTML. The picture is one hand-written WebGL2 renderer with no 3D library.

```bash
npm install
npm run dev
npm run build     # also pre-renders every page, sitemap.xml and llms.txt
npm run preview
```

## Where things are

- `src/data/projects.json`, `profile.json`: facts, dates and numbers
- `src/data/stories.js`: the plain-words text for each project, its millisecond and its form
- `src/data/blog.json`: essays
- `src/demos/`: one hands-on piece per project
- `src/gap/`: the picture. `shaders.js` (the forms), `places.js` (cameras, light and the landing script), `gap.js` (the loop), `stage.js` (React side)
- `src/config/deployments.ts`: live demo URLs behind `/go/...`
- `journeys/350ms/index.html`: the landing journey as a single file, built by `node scripts/prototype.mjs`

Add `?nogl` to any address to see the site without WebGL.

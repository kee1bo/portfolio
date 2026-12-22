# saivikas.work: follow the crow

The site is an illusion you walk through: an eye opens, a crow leads you down a hall of mirrors, the mirrors turn into eyes, and it breaks. Every project has its own eye and its own power.

React and Vite, pre-rendered to static HTML. The picture is one hand-written WebGL2 renderer with no 3D library: `src/gen/shader.js` (scenes, eyes, powers), `src/gen/crow.js` (the bird and its wingbeat), `src/gen/engine.js` (camera, flight, timing), `src/data/eyes.js` (which project gets which eye).

## Where things are

- `src/data/projects.json`, `profile.json`: facts, dates and numbers
- `src/data/stories.js`: the plain-words text for each project, and `src/data/flows.js`: its architecture diagram
- `src/data/blog.json`: essays
- `src/demos/`: one hands-on piece per project
- `src/gap/`: the picture. `shaders.js` (the forms), `places.js` (cameras, light and the landing script), `gap.js` (the loop), `stage.js` (React side)
- `src/config/deployments.ts`: live demo URLs behind `/go/...`
- `journeys/350ms/index.html`: the landing journey as a single file, built by `node scripts/prototype.mjs`

Add `?nogl` to any address to see the site without WebGL.

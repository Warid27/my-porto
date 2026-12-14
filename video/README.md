# Project preview videos

The short loops in the Projects section are made with [Remotion](https://www.remotion.dev/) from real screenshots of each live site, recorded on 2026-12-15 in a 1280×800 browser window. Nothing in them is mocked up.

- `public/frames/<project>/` holds the screenshots in the order they play.
- `src/Preview.tsx` crossfades them with a slow zoom and loops back to the first frame.
- `render.mjs` writes the finished MP4 files to `../public/videos/`, which the site serves.

```bash
cd video
npm install
npm run render            # all projects
npm run render -- shooter # one project
npm run studio            # preview and tweak in the browser
```

To add a project, put its screenshots in `public/frames/<id>/`, add the id and frame count to `src/projects.js`, render it, and set `"video": "<id>.mp4"` on the project in `data/projects.json`.

Crossy Road Three.js and NUI Hand Tracking have no preview yet: the recording browser had no WebGL and no webcam, so their live pages could not be captured in motion.

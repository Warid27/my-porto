// Renders every preview (or the ids given as arguments) to ../public/videos.
// Set CHROME_PATH to use a local Chrome instead of the one Remotion downloads.
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {projects} from './src/projects.js';

const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(projects);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.CHROME_PATH || null;

for (const id of ids) {
  const composition = await selectComposition({serveUrl, id, browserExecutable});
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    crf: 30,
    pixelFormat: 'yuv420p',
    muted: true,
    browserExecutable,
    outputLocation: path.resolve('../public/videos', `${id}.mp4`),
  });
  console.log(`rendered ${id}`);
}

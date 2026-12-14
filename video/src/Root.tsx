import React from 'react';
import {Composition} from 'remotion';
import {Preview, durationFor} from './Preview';
import {projects} from './projects.js';

const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <>
    {Object.entries(projects).map(([slug, count]) => (
      <Composition
        key={slug}
        id={slug}
        component={Preview}
        width={1280}
        height={800}
        fps={FPS}
        durationInFrames={durationFor(count, FPS)}
        defaultProps={{slug, count}}
      />
    ))}
  </>
);

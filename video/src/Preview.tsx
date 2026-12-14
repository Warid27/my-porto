import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// Seconds each real frame stays on screen, and the crossfade between them.
const holdSeconds = (count: number) => Math.min(2.6, Math.max(1.4, 9 / count));
const FADE = 0.45;

export const durationFor = (count: number, fps: number) => Math.round(count * holdSeconds(count) * fps);

type Props = {slug: string; count: number};

export const Preview: React.FC<Props> = ({slug, count}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const hold = Math.round(holdSeconds(count) * fps);
  const fade = Math.round(FADE * fps);
  const src = (i: number) => staticFile(`frames/${slug}/${String((i % count) + 1).padStart(2, '0')}.jpg`);

  const index = Math.floor(frame / hold);
  const local = frame - index * hold;
  // The last stretch of each hold fades into the next shot; the final one fades into the first, so the loop is seamless.
  const nextOpacity = interpolate(local, [hold - fade, hold], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  // One slow breathing zoom shared by both layers, so a crossfade never doubles the text, and it ends where it began for a clean loop.
  const zoom = 1 + 0.025 * (1 - Math.cos((2 * Math.PI * frame) / durationInFrames)) / 2;

  return (
    <AbsoluteFill style={{backgroundColor: '#f4f1ea'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '50% 30%'}}>
        <Img src={src(index)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {nextOpacity > 0 && (
        <AbsoluteFill style={{opacity: nextOpacity, transform: `scale(${zoom})`, transformOrigin: '50% 30%'}}>
          <Img src={src(index + 1)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

import React from 'react';
import { Img } from 'remotion';

// Mouth rectangles are in the original sprite coordinates so the rest of the pose stays fixed.
const SPRITES = {
  ryo: { rest: 'ryo-rest', speaking: 'ryo', width: 1024, height: 1536, mouth: { x: 449, y: 180, width: 82, height: 70 } },
  mira: { rest: 'mira-rest', speaking: 'mira', width: 1024, height: 1536, mouth: { x: 477, y: 190, width: 96, height: 82 } },
  ren: { rest: 'ren', speaking: 'ren-talk', width: 941, height: 1672, mouth: { x: 429, y: 218, width: 88, height: 62 } },
};

const ASSET_FOLDER = `${import.meta.env.BASE_URL}video/anime`;

export default function TalkingMascot({ name, pose, motion, shadow, openness }) {
  const { rest, speaking, width, height, mouth } = SPRITES[name];
  const scale = Math.min(pose.width / width, pose.height / height);
  const imageWidth = width * scale;
  const imageHeight = height * scale;

  return (
    <div aria-hidden="true" style={{
      position: 'absolute', ...pose, transform: motion,
      transformOrigin: '50% 22%', filter: `drop-shadow(0px 16px 18px ${shadow}b5)`,
    }}>
      <div style={{ position: 'absolute', bottom: 0, left: (pose.width - imageWidth) / 2, width: imageWidth, height: imageHeight }}>
        <Img src={`${ASSET_FOLDER}/${rest}.png`} alt="" style={{ width: '100%', height: '100%' }} />
        <div style={{
          position: 'absolute', left: mouth.x * scale, top: mouth.y * scale,
          width: mouth.width * scale, height: mouth.height * scale,
          overflow: 'hidden', opacity: openness >= 0.26 ? 1 : 0,
          maskImage: 'radial-gradient(ellipse closest-side, #000 79%, transparent 100%)',
        }}>
          <Img src={`${ASSET_FOLDER}/${speaking}.png`} alt="" style={{
            position: 'absolute', left: -mouth.x * scale, top: -mouth.y * scale,
            width: imageWidth, height: imageHeight, maxWidth: 'none',
          }} />
        </div>
      </div>
    </div>
  );
}

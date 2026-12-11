import React from 'react';
import { Composition } from 'remotion';
import { Video26GorongGorongBulat } from './videos/gorong-gorong/Video26GorongGorongBulat';
import { VIDEO26_TOTAL_FRAMES, VIDEO26_FPS } from './videos/gorong-gorong/timeline';

export const Root: React.FC = () => (
  <>
    <Composition
      id="Video26GorongGorongBulat"
      component={Video26GorongGorongBulat}
      durationInFrames={VIDEO26_TOTAL_FRAMES}
      fps={VIDEO26_FPS}
      width={1080}
      height={1920}
    />
  </>
);

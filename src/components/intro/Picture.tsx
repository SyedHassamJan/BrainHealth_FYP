import { memo, type ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

import type { PictureId } from '@/lib/intro';

/** Plain shapes on a 120 x 120 canvas. Each carries its own background, so it looks the same in light and dark. */
const pictures: Record<PictureId, { sky: string; art: ReactNode }> = {
  cat: {
    sky: '#e6f0ec',
    art: (
      <>
        <Ellipse cx={60} cy={108} rx={44} ry={6} fill="#cfe0da" />
        <Path d="M84 98 C108 98 106 70 96 66" stroke="#d39c78" strokeWidth={8} strokeLinecap="round" fill="none" />
        <Path d="M36 106 C34 78 44 64 60 64 C76 64 86 78 84 106 Z" fill="#e3b08d" />
        <Path d="M36 42 L38 16 L56 30 Z" fill="#e3b08d" />
        <Path d="M84 42 L82 16 L64 30 Z" fill="#e3b08d" />
        <Path d="M40 34 L41 23 L49 30 Z" fill="#f3d3c2" />
        <Path d="M80 34 L79 23 L71 30 Z" fill="#f3d3c2" />
        <Ellipse cx={60} cy={48} rx={28} ry={24} fill="#e9bb9b" />
        <G stroke="#6b5348" strokeWidth={2.4} strokeLinecap="round" fill="none">
          <Path d="M42 46 Q47 51 52 46" />
          <Path d="M68 46 Q73 51 78 46" />
          <Path d="M54 59 Q57 62 60 59 Q63 62 66 59" />
        </G>
        <Path d="M57 54 L63 54 L60 58 Z" fill="#b9776a" />
        <G stroke="#b98a70" strokeWidth={1.5} strokeLinecap="round">
          <Line x1={25} y1={53} x2={39} y2={55} />
          <Line x1={25} y1={61} x2={39} y2={59} />
          <Line x1={95} y1={53} x2={81} y2={55} />
          <Line x1={95} y1={61} x2={81} y2={59} />
        </G>
      </>
    ),
  },
  turtle: {
    sky: '#f6eee3',
    art: (
      <>
        <Ellipse cx={58} cy={96} rx={50} ry={7} fill="#e6d8c3" />
        <Rect x={28} y={74} width={16} height={22} rx={8} fill="#9cc2a0" />
        <Rect x={66} y={74} width={16} height={22} rx={8} fill="#9cc2a0" />
        <Path d="M18 78 L8 84 L22 86 Z" fill="#9cc2a0" />
        <Path d="M76 82 C88 82 86 66 92 58 L106 66 C104 82 96 90 80 88 Z" fill="#9cc2a0" />
        <Ellipse cx={100} cy={58} rx={14} ry={12} fill="#a9cdac" />
        <Path d="M16 82 C16 48 36 32 54 32 C74 32 92 48 92 82 Z" fill="#6f9f8a" />
        <Path d="M44 46 L64 46 L72 61 L64 76 L44 76 L36 61 Z" stroke="#5a8876" strokeWidth={3} strokeLinejoin="round" fill="#82b09b" />
        <Rect x={14} y={78} width={80} height={8} rx={4} fill="#8ab8a3" />
        <Path d="M99 56 Q103 60 107 56" stroke="#47604f" strokeWidth={2.2} strokeLinecap="round" fill="none" />
        <Path d="M103 65 Q108 66 111 62" stroke="#47604f" strokeWidth={1.8} strokeLinecap="round" fill="none" />
      </>
    ),
  },
  mountain: {
    sky: '#dfeaf2',
    art: (
      <>
        <Circle cx={94} cy={26} r={11} fill="#f5dfb2" />
        <Path d="M54 100 L88 46 L124 100 Z" fill="#a9bfcf" />
        <Path d="M-4 104 L48 22 L100 104 Z" fill="#86a3b6" />
        <Path d="M48 22 L64 47 L56 43 L49 51 L41 43 L32 47 Z" fill="#ffffff" />
        <Path d="M88 46 L98 61 L91 58 L86 63 L79 60 Z" fill="#ffffff" />
        <Path d="M0 98 Q34 86 64 97 T120 94 L120 120 L0 120 Z" fill="#a8cbb0" />
      </>
    ),
  },
  tree: {
    sky: '#e7eff4',
    art: (
      <>
        <Path d="M0 98 Q60 86 120 98 L120 120 L0 120 Z" fill="#b9d6bb" />
        <Path d="M53 102 C56 84 55 74 54 62 L66 62 C65 74 64 84 67 102 Z" fill="#a98467" />
        <Circle cx={38} cy={52} r={20} fill="#86b892" />
        <Circle cx={82} cy={52} r={20} fill="#86b892" />
        <Circle cx={60} cy={34} r={24} fill="#95c5a0" />
        <Circle cx={60} cy={56} r={20} fill="#8dbf99" />
      </>
    ),
  },
  teacup: {
    sky: '#efecf7',
    art: (
      <>
        <G stroke="#c3bbdf" strokeWidth={4} strokeLinecap="round" fill="none">
          <Path d="M46 34 C40 27 52 23 46 14" />
          <Path d="M64 34 C58 27 70 23 64 14" />
        </G>
        <Path d="M84 56 C106 52 106 82 78 80" stroke="#8fb9b2" strokeWidth={7} fill="none" />
        <Ellipse cx={56} cy={99} rx={42} ry={6} fill="#8fb9b2" />
        <Path d="M24 48 L88 48 C88 76 76 94 56 94 C36 94 24 76 24 48 Z" fill="#a6cfc8" />
        <Ellipse cx={56} cy={48} rx={32} ry={7} fill="#c3e0db" />
        <Ellipse cx={56} cy={49} rx={27} ry={4.6} fill="#c99a75" />
      </>
    ),
  },
  umbrella: {
    sky: '#e4ebf1',
    art: (
      <>
        <Path d="M60 56 L60 94 C60 106 76 106 76 95" stroke="#8d7767" strokeWidth={5} strokeLinecap="round" fill="none" />
        <Line x1={60} y1={14} x2={60} y2={22} stroke="#8d7767" strokeWidth={5} strokeLinecap="round" />
        <Path d="M12 62 C14 34 34 20 60 20 C86 20 106 34 108 62 Q100 54 92 62 Q84 54 76 62 Q68 54 60 62 Q52 54 44 62 Q36 54 28 62 Q20 54 12 62 Z" fill="#b3a9d8" />
        <Path d="M44 62 C44 42 50 28 60 20 C70 28 76 42 76 62 Q68 54 60 62 Q52 54 44 62 Z" fill="#cbc3e8" />
      </>
    ),
  },
};

export const Picture = memo(function Picture({ id, size }: { id: PictureId; size: number }) {
  const { sky, art } = pictures[id];
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Rect x={0} y={0} width={120} height={120} fill={sky} />
      {art}
    </Svg>
  );
});

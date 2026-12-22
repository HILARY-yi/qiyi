import { useId, type CSSProperties } from 'react';
import type { CollageMotif } from '../types';

export const CHALK_THEME_BACKDROPS: Record<
  CollageMotif,
  { gradient: string; textColor: string; accent: string; shortTag: string }
> = {
  branch: {
    gradient: 'linear-gradient(155deg, #3D6942 0%, #567F52 46%, #2F5033 100%)',
    textColor: '#F7FAF3',
    accent: '#D8EDC9',
    shortTag: '大树与星雨',
  },
  bouquet: {
    gradient: 'linear-gradient(155deg, #DE9796 0%, #C6ACA8 44%, #679FB4 100%)',
    textColor: '#FFFDF9',
    accent: '#F8D487',
    shortTag: '郁金香花束',
  },
  catstar: {
    gradient: 'linear-gradient(155deg, #255A79 0%, #3E7B99 52%, #1E4660 100%)',
    textColor: '#F5FAFC',
    accent: '#FBE28A',
    shortTag: '摘星小猫',
  },
  firework: {
    gradient: 'linear-gradient(155deg, #225178 0%, #3B7CA4 56%, #204A6A 100%)',
    textColor: '#F5FAFD',
    accent: '#F8C4D8',
    shortTag: '夏夜烟花',
  },
  xmas: {
    gradient: 'linear-gradient(155deg, #1E2E3F 0%, #354D63 54%, #1A2938 100%)',
    textColor: '#F3F7FA',
    accent: '#FBE69A',
    shortTag: '雪山圣诞树',
  },
  cake: {
    gradient: 'linear-gradient(160deg, #BFA1A4 0%, #DE9670 46%, #EBC03D 100%)',
    textColor: '#FFFDF7',
    accent: '#FFF2B8',
    shortTag: '生日蜡烛',
  },
  cone: {
    gradient: 'linear-gradient(155deg, #3A253A 0%, #503C56 54%, #2B2034 100%)',
    textColor: '#FAF4F8',
    accent: '#F8BCD0',
    shortTag: '莓果甜筒',
  },
  fountain: {
    gradient: 'linear-gradient(155deg, #2D4649 0%, #517070 50%, #2B4244 100%)',
    textColor: '#F4F8F6',
    accent: '#C5E7F0',
    shortTag: '许愿喷泉',
  },
  rose: {
    gradient: 'linear-gradient(155deg, #252842 0%, #3E436A 52%, #21233B 100%)',
    textColor: '#F5F4FB',
    accent: '#F9C4D7',
    shortTag: '玻璃玫瑰',
  },
};

export const CRAYON_DRAWING_ITEMS: Array<{
  motif: CollageMotif;
  title: string;
  tag: string;
  englishCaption: string;
}> = [
  { motif: 'branch', title: '回忆之树', tag: '生长 · 细雨', englishCaption: 'after the rain' },
  { motif: 'bouquet', title: '温柔花束', tag: '明媚 · 感激', englishCaption: 'grown with love' },
  { motif: 'catstar', title: '生日愿望', tag: '陪伴 · 心愿', englishCaption: 'i caught a star' },
  { motif: 'firework', title: '夏夜烟花', tag: '喜悦 · 绽放', englishCaption: 'small wishes' },
  { motif: 'xmas', title: '初雪晨光', tag: '静谧 · 治愈', englishCaption: 'first snow' },
  { motif: 'cake', title: '甜点时光', tag: '温暖 · 庆祝', englishCaption: 'one warm candle' },
  { motif: 'cone', title: '夏日甜筒', tag: '轻快 · 放晴', englishCaption: 'summer melted' },
  { motif: 'fountain', title: '许愿喷泉', tag: '期盼 · 微光', englishCaption: 'by the fountain' },
  { motif: 'rose', title: '玻璃花房', tag: '守护 · 温柔', englishCaption: 'one quiet wish' },
];

function strokeVars(len: number, delay = 0, dur = 1.4, opacity = 1): CSSProperties {
  return {
    ['--path-len' as string]: `${len}`,
    ['--draw-delay' as string]: `${delay}s`,
    ['--draw-dur' as string]: `${dur}s`,
    ['--target-opacity' as string]: `${opacity}`,
  };
}

function bloomVars(delay = 0.9): CSSProperties {
  return {
    ['--bloom-delay' as string]: `${delay}s`,
  };
}

function whisperVars(delay = 1.6, opacity = 0.85): CSSProperties {
  return {
    ['--whisper-delay' as string]: `${delay}s`,
    ['--whisper-opacity' as string]: `${opacity}`,
  };
}

/** Multi-pass wax crayon stroke: soft smudge underlayer + rough pastel stroke + bright core sheen */
function CrayonPath({
  d,
  color,
  width = 4.2,
  len = 360,
  delay = 0,
  dur = 1.35,
  core = '#FFFDF8',
  opacity = 0.96,
  fill = 'none',
  fillOpacity,
  staticMode = false,
}: {
  d: string;
  color: string;
  width?: number;
  len?: number;
  delay?: number;
  dur?: number;
  core?: string;
  opacity?: number;
  fill?: string;
  fillOpacity?: number;
  staticMode?: boolean;
}) {
  const cls = staticMode ? undefined : 'chalk-stroke';
  return (
    <g>
      {/* Wide powdery crayon smudge halo */}
      <path
        d={d}
        stroke={color}
        strokeWidth={width * 1.95}
        fill="none"
        className={cls}
        style={staticMode ? { opacity: opacity * 0.22 } : strokeVars(len, delay, dur, opacity * 0.22)}
      />
      {/* Main rough wax-crayon body stroke */}
      <path
        d={d}
        stroke={color}
        strokeWidth={width}
        fill={fill}
        fillOpacity={fillOpacity}
        className={cls}
        style={staticMode ? { opacity } : strokeVars(len, delay, dur, opacity)}
      />
      {/* Bright powdery inner wax core */}
      <path
        d={d}
        stroke={core}
        strokeWidth={Math.max(1.1, width * 0.34)}
        fill="none"
        className={cls}
        style={
          staticMode
            ? { opacity: opacity * 0.62 }
            : strokeVars(len, delay + 0.05, dur, opacity * 0.62)
        }
      />
    </g>
  );
}

/** Hand-drawn bumpy crayon star matching IMG_5436 */
function ChalkStar({
  x,
  y,
  scale = 1,
  fill = '#F9E69E',
  delay = 1.2,
  staticMode = false,
}: {
  x: number;
  y: number;
  scale?: number;
  fill?: string;
  delay?: number;
  staticMode?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      className={staticMode ? undefined : 'bloom-in'}
      style={staticMode ? undefined : bloomVars(delay)}
    >
      <circle cx="0" cy="0" r="10" fill={fill} opacity="0.18" />
      <path
        d="M0 -11 L3.1 -3.6 L10.8 -2.6 L4.9 2.6 L6.4 10.2 L0 6.2 L-6.4 10.2 L-4.9 2.6 L-10.8 -2.6 L-3.1 -3.6 Z"
        fill={fill}
        opacity="0.94"
      />
    </g>
  );
}

/** Atmospheric crayon speckle motes around drawings */
function CrayonSpecks({
  points,
  staticMode = false,
}: {
  points: Array<{ x: number; y: number; r: number; c: string; dl: number }>;
  staticMode?: boolean;
}) {
  return (
    <g>
      {points.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={p.r}
          fill={p.c}
          opacity="0.72"
          className={staticMode ? undefined : 'sparkle-twinkle'}
          style={
            staticMode
              ? undefined
              : {
                  animationDelay: `${p.dl}s`,
                  animationDuration: `${3.4 + (i % 4) * 0.7}s`,
                }
          }
        />
      ))}
    </g>
  );
}

interface ChalkArtScenesProps {
  motif: CollageMotif;
  className?: string;
  animateRain?: boolean;
  showNotes?: boolean;
  staticMode?: boolean;
}

/**
 * Hand-drawn glowing wax-crayon / oil-pastel animated SVG scenes closely matching
 * IMG_5436 — strokes draw sequentially from root to bloom with powdery texture,
 * glowing speckles, and delicate poetic corner whispers.
 */
export function ChalkArtScenes({
  motif,
  className = 'h-full w-full',
  animateRain = true,
  showNotes = true,
  staticMode = false,
}: ChalkArtScenesProps) {
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');
  const filterId = `crayon-tex-${motif}-${safeId}`;
  const noteClass = staticMode ? 'opacity-85' : 'crayon-whisper';

  return (
    <svg
      viewBox="0 0 420 420"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        {/* Dual-pass powdery wax-crayon texture mimicking hand-rubbed pastel on grainy paper */}
        <filter id={filterId} x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves="3"
            seed="11"
            result="grain"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="grain"
            scale="3.6"
            xChannelSelector="R"
            yChannelSelector="G"
            result="rough"
          />
          <feTurbulence
            type="turbulence"
            baseFrequency="1.45"
            numOctaves="2"
            seed="3"
            result="speck"
          />
          <feDisplacementMap
            in="rough"
            in2="speck"
            scale="1.25"
            xChannelSelector="B"
            yChannelSelector="R"
          />
        </filter>
      </defs>

      <g filter={`url(#${filterId})`} strokeLinecap="round" strokeLinejoin="round">
        {motif === 'branch' && (
          <g className={staticMode ? undefined : 'canopy-sway'}>
            {/* Roots anchor into the moss ground first */}
            <CrayonPath
              d="M204 388 C174 398, 146 404, 118 408 M216 386 C248 398, 276 404, 306 408"
              color="#EAF3DF"
              width={3.6}
              len={220}
              delay={0}
              dur={0.85}
              staticMode={staticMode}
            />
            {/* Double-layered crayon main trunk growing smoothly upward */}
            <CrayonPath
              d="M204 410 C203 340, 198 282, 198 214 C198 164, 206 112, 212 38"
              color="#F9F7E9"
              width={5.6}
              len={410}
              delay={0.12}
              dur={1.55}
              staticMode={staticMode}
            />
            <CrayonPath
              d="M216 410 C218 342, 214 288, 214 222 C216 176, 218 124, 224 46"
              color="#E1EED1"
              width={3.4}
              len={400}
              delay={0.22}
              dur={1.5}
              staticMode={staticMode}
            />

            {/* Lower wide spreading branches */}
            <CrayonPath
              d="M204 298 C158 270, 114 252, 48 228"
              color="#FAF7EB"
              width={4.2}
              len={210}
              delay={0.55}
              dur={1.15}
              staticMode={staticMode}
            />
            <CrayonPath
              d="M212 272 C264 244, 316 226, 376 206"
              color="#FAF7EB"
              width={4.2}
              len={210}
              delay={0.62}
              dur={1.15}
              staticMode={staticMode}
            />

            {/* Mid branches */}
            <CrayonPath
              d="M204 218 C158 184, 110 156, 58 126"
              color="#F5FAF0"
              width={3.8}
              len={200}
              delay={0.82}
              dur={1.1}
              staticMode={staticMode}
            />
            <CrayonPath
              d="M214 204 C260 174, 306 146, 362 118"
              color="#F5FAF0"
              width={3.8}
              len={200}
              delay={0.88}
              dur={1.1}
              staticMode={staticMode}
            />

            {/* Upper crown branches */}
            <CrayonPath
              d="M206 144 C172 112, 146 88, 114 54"
              color="#FAF7EB"
              width={3.2}
              len={150}
              delay={1.08}
              dur={0.95}
              staticMode={staticMode}
            />
            <CrayonPath
              d="M216 138 C252 108, 280 84, 308 50"
              color="#FAF7EB"
              width={3.2}
              len={150}
              delay={1.12}
              dur={0.95}
              staticMode={staticMode}
            />

            {/* Fine organic twigs */}
            <CrayonPath
              d="M124 256 L104 212 M298 232 L322 188 M136 172 L112 132 M288 158 L312 116 M160 100 L144 68 M262 96 L282 64"
              color="#E4F2D4"
              width={2.6}
              len={290}
              delay={1.25}
              dur={0.95}
              staticMode={staticMode}
            />

            {/* Tiny pastel crayon blossoms & leaf curls popping after branches finish */}
            {[
              { x: 58, y: 126, c: '#F9D6E4', d: 1.55 },
              { x: 114, y: 54, c: '#FFF5BE', d: 1.68 },
              { x: 214, y: 36, c: '#FDE8EE', d: 1.75 },
              { x: 308, y: 50, c: '#D6EEF7', d: 1.65 },
              { x: 362, y: 118, c: '#F9D6E4', d: 1.62 },
              { x: 376, y: 206, c: '#FFF5BE', d: 1.58 },
              { x: 48, y: 228, c: '#D6EEF7', d: 1.52 },
              { x: 104, y: 212, c: '#DFF2CF', d: 1.72 },
              { x: 322, y: 188, c: '#DFF2CF', d: 1.78 },
            ].map((b, i) => (
              <g
                key={i}
                className={staticMode ? undefined : 'bloom-in'}
                style={staticMode ? undefined : bloomVars(b.d)}
              >
                <circle cx={b.x} cy={b.y} r="9" fill={b.c} opacity="0.28" />
                <circle cx={b.x} cy={b.y} r="6.2" fill={b.c} opacity="0.92" />
                <circle cx={b.x} cy={b.y} r="2.3" fill="#FFFFFF" />
              </g>
            ))}

            {/* Twinkling golden stars matching IMG_5436 */}
            <ChalkStar x={144} y={98} scale={0.95} delay={1.7} staticMode={staticMode} />
            <ChalkStar x={274} y={92} scale={1.18} delay={1.82} staticMode={staticMode} />
            <ChalkStar x={162} y={248} scale={0.85} delay={1.9} staticMode={staticMode} />
            <ChalkStar x={262} y={272} scale={0.95} delay={1.95} staticMode={staticMode} />
            <ChalkStar x={338} y={266} scale={0.78} fill="#FFF7D6" delay={2.02} staticMode={staticMode} />

            {/* Ambient floating pollen dust */}
            <CrayonSpecks
              staticMode={staticMode}
              points={[
                { x: 84, y: 174, r: 2.2, c: '#FFF8D8', dl: 0.2 },
                { x: 242, y: 142, r: 1.8, c: '#FFFFFF', dl: 1.1 },
                { x: 344, y: 158, r: 2.1, c: '#FCE1EA', dl: 0.7 },
                { x: 184, y: 318, r: 2, c: '#DCEFE0', dl: 1.5 },
              ]}
            />

            {/* Soft falling pastel blue raindrops */}
            {animateRain &&
              !staticMode &&
              [
                { x: 118, y: 150, dl: '0s' },
                { x: 294, y: 176, dl: '0.8s' },
                { x: 320, y: 296, dl: '1.4s' },
                { x: 96, y: 300, dl: '0.5s' },
                { x: 274, y: 320, dl: '1.9s' },
                { x: 148, y: 316, dl: '1.1s' },
              ].map((r, i) => (
                <path
                  key={i}
                  d={`M${r.x} ${r.y} C${r.x - 4.5} ${r.y + 8}, ${r.x - 4.5} ${r.y + 13}, ${r.x} ${r.y + 13} C${r.x + 4.5} ${r.y + 13}, ${r.x + 4.5} ${r.y + 8}, ${r.x} ${r.y} Z`}
                  fill="#BBE2F2"
                  opacity="0.86"
                  className="rain-drop"
                  style={{ animationDelay: r.dl }}
                />
              ))}
          </g>
        )}

        {motif === 'bouquet' && (
          <g className={staticMode ? undefined : 'canopy-sway'}>
            {/* Curved pastel tulip stems growing upward */}
            {[
              { d: 'M210 384 C206 300, 180 218, 132 114', c: '#C6EBB3', dl: 0 },
              { d: 'M210 384 C210 296, 198 206, 190 90', c: '#D0F0BC', dl: 0.12 },
              { d: 'M210 384 C214 294, 232 206, 258 100', c: '#C6EBB3', dl: 0.22 },
              { d: 'M210 384 C218 308, 254 224, 310 132', c: '#D0F0BC', dl: 0.3 },
              { d: 'M210 384 C196 308, 150 232, 92 174', c: '#BFE2AA', dl: 0.38 },
            ].map((s, i) => (
              <CrayonPath
                key={i}
                d={s.d}
                color={s.c}
                width={4.8}
                len={320}
                delay={s.dl}
                dur={1.25}
                staticMode={staticMode}
              />
            ))}

            {/* Soft leaf arcs wrapping stems */}
            <CrayonPath
              d="M204 298 C154 268, 132 230, 128 204 M218 296 C272 268, 294 232, 298 204"
              color="#C8EBB6"
              width={4.2}
              len={240}
              delay={0.62}
              dur={1.0}
              staticMode={staticMode}
            />

            {/* Glowing wax-crayon tulip blossoms */}
            {[
              { x: 132, y: 110, rot: -18, c: '#F8D487', dl: 1.05 },
              { x: 190, y: 86, rot: -4, c: '#F9B7C7', dl: 1.18 },
              { x: 258, y: 96, rot: 12, c: '#E1C4F4', dl: 1.28 },
              { x: 310, y: 130, rot: 26, c: '#F9B7C7', dl: 1.38 },
              { x: 92, y: 172, rot: -32, c: '#A9DFF2', dl: 1.44 },
            ].map((t, i) => (
              <g
                key={i}
                transform={`translate(${t.x} ${t.y}) rotate(${t.rot})`}
                className={staticMode ? undefined : 'bloom-in'}
                style={staticMode ? undefined : bloomVars(t.dl)}
              >
                <path
                  d="M0 18 C-22 15, -24 -16, -15 -26 L-5 -11 L0 -28 L5 -11 L15 -26 C24 -16, 22 15, 0 18 Z"
                  fill={t.c}
                  fillOpacity="0.42"
                  stroke={t.c}
                  strokeWidth="4.4"
                />
                <path
                  d="M-8 -8 C-6 2, -2 10, 0 14 M8 -8 C6 2, 2 10, 0 14"
                  stroke="#FFFDF9"
                  strokeWidth="1.6"
                  opacity="0.72"
                />
              </g>
            ))}

            {/* Butter-yellow ribbon bow tying bouquet */}
            <CrayonPath
              d="M210 326 C168 288, 144 334, 208 334 C272 334, 250 288, 210 326 M206 334 L178 382 M214 334 L240 382"
              color="#FBE28A"
              width={4.6}
              len={270}
              delay={1.0}
              dur={1.15}
              staticMode={staticMode}
            />
            <ChalkStar x={156} y={76} scale={0.95} fill="#F9DDE8" delay={1.55} staticMode={staticMode} />
            <ChalkStar x={282} y={72} scale={1.15} fill="#FFF2A8" delay={1.65} staticMode={staticMode} />
            <ChalkStar x={338} y={228} scale={0.82} fill="#E6F4FA" delay={1.75} staticMode={staticMode} />
            <CrayonSpecks
              staticMode={staticMode}
              points={[
                { x: 108, y: 84, r: 2.2, c: '#FFF5C8', dl: 0.3 },
                { x: 328, y: 90, r: 2.0, c: '#FBE0EB', dl: 0.9 },
                { x: 96, y: 274, r: 2.2, c: '#E6F5FC', dl: 1.4 },
              ]}
            />
          </g>
        )}

        {motif === 'catstar' && (
          <g>
            {/* Fluffy round kitten silhouette */}
            <CrayonPath
              d="M142 184 L152 126 L186 154 C204 148, 224 148, 242 154 L276 126 L286 184 C310 216, 304 268, 266 286 C234 300, 186 300, 154 286 C116 268, 112 216, 142 184 Z"
              color="#FAF7EB"
              width={5.0}
              len={760}
              delay={0}
              dur={1.6}
              staticMode={staticMode}
            />
            {/* Birthday party hat */}
            <CrayonPath
              d="M196 136 L224 64 L258 140"
              color="#F7C9DA"
              width={4.8}
              len={210}
              delay={0.62}
              dur={1.0}
              staticMode={staticMode}
            />
            <CrayonPath
              d="M210 106 L242 114 M202 126 L250 132"
              color="#FFF0A8"
              width={3.0}
              len={120}
              delay={0.95}
              dur={0.7}
              staticMode={staticMode}
            />
            <ChalkStar x={224} y={60} scale={1.15} fill="#FFE99A" delay={1.3} staticMode={staticMode} />
            {/* Happy closed eyes, rosy cheeks, whiskers & mouth */}
            <CrayonPath
              d="M180 206 Q190 194 198 206 M234 206 Q242 194 252 206 M204 222 Q212 230 218 222 Q224 230 232 222"
              color="#FAF7EB"
              width={4.0}
              len={140}
              delay={0.98}
              dur={0.85}
              staticMode={staticMode}
            />
            <CrayonPath
              d="M142 222 L116 218 M144 232 L118 236 M284 222 L310 218 M282 232 L308 236"
              color="#EBF5F8"
              width={2.6}
              len={130}
              delay={1.12}
              dur={0.75}
              staticMode={staticMode}
            />
            <g className={staticMode ? undefined : 'bloom-in'} style={staticMode ? undefined : bloomVars(1.22)}>
              <circle cx="172" cy="222" r="8" fill="#F8A8C0" opacity="0.52" />
              <circle cx="260" cy="222" r="8" fill="#F8A8C0" opacity="0.52" />
            </g>
            {/* Big glowing wish star hugged below */}
            <CrayonPath
              d="M214 254 L229 292 L270 294 L237 319 L250 358 L214 334 L178 358 L191 319 L158 294 L199 292 Z"
              color="#FBE28A"
              fill="#FBE28A"
              fillOpacity={0.22}
              width={5.4}
              len={500}
              delay={0.68}
              dur={1.45}
              staticMode={staticMode}
            />
            <ChalkStar x={106} y={120} scale={1.0} fill="#F9C9DB" delay={1.5} staticMode={staticMode} />
            <ChalkStar x={324} y={146} scale={1.08} fill="#FFF2B8" delay={1.6} staticMode={staticMode} />
            <ChalkStar x={118} y={322} scale={0.76} fill="#DCEEF7" delay={1.72} staticMode={staticMode} />
            <CrayonSpecks
              staticMode={staticMode}
              points={[
                { x: 96, y: 186, r: 2.3, c: '#FFF5CA', dl: 0.4 },
                { x: 332, y: 244, r: 2.1, c: '#F8D4E4', dl: 1.0 },
                { x: 298, y: 94, r: 2.2, c: '#FFFFFF', dl: 1.5 },
              ]}
            />
          </g>
        )}

        {motif === 'firework' && (
          <g>
            {/* Rising launch trails */}
            <CrayonPath
              d="M158 370 Q148 260, 158 148 M274 378 Q284 290, 274 204 M146 392 Q138 342, 146 288"
              color="#DDEEF8"
              width={2.0}
              len={420}
              delay={0}
              dur={0.8}
              opacity={0.45}
              staticMode={staticMode}
            />
            {[
              { cx: 158, cy: 146, r: 88, c: '#B8E5F8', dl: 0.35 },
              { cx: 274, cy: 204, r: 96, c: '#F8C4D8', dl: 0.68 },
              { cx: 146, cy: 288, r: 66, c: '#FBE6A2', dl: 0.98 },
            ].map((fw, fi) => (
              <g key={fi}>
                {Array.from({ length: 14 }, (_, ri) => {
                  const ang = (ri * Math.PI * 2) / 14;
                  const lenR = ri % 2 === 0 ? fw.r : fw.r * 0.68;
                  const x2 = fw.cx + Math.cos(ang) * lenR;
                  const y2 = fw.cy + Math.sin(ang) * lenR;
                  return (
                    <CrayonPath
                      key={ri}
                      d={`M${fw.cx} ${fw.cy} Q${(fw.cx + x2) / 2} ${(fw.cy + y2) / 2 - 12} ${x2} ${y2}`}
                      color={fw.c}
                      width={ri % 2 === 0 ? 3.8 : 2.8}
                      len={120}
                      delay={fw.dl + ri * 0.025}
                      dur={0.88}
                      staticMode={staticMode}
                    />
                  );
                })}
                <ChalkStar x={fw.cx} y={fw.cy} scale={0.95} fill="#FFFDF4" delay={fw.dl + 0.55} staticMode={staticMode} />
              </g>
            ))}
            <ChalkStar x={318} y={88} scale={1.08} fill="#FFF7D6" delay={1.5} staticMode={staticMode} />
            <ChalkStar x={82} y={82} scale={0.78} fill="#E6F4FA" delay={1.6} staticMode={staticMode} />
            <CrayonSpecks
              staticMode={staticMode}
              points={[
                { x: 76, y: 186, r: 2.3, c: '#FBE6A2', dl: 0.2 },
                { x: 356, y: 274, r: 2.4, c: '#F8C4D8', dl: 0.8 },
                { x: 224, y: 82, r: 2.1, c: '#B8E5F8', dl: 1.3 },
              ]}
            />
          </g>
        )}

        {motif === 'xmas' && (
          <g>
            {/* Tall glowing snowy mountain / pine peak */}
            <CrayonPath
              d="M210 62 C194 146, 150 216, 112 278 C178 242, 242 242, 308 278 C270 216, 226 146, 210 62 Z"
              color="#F7FAF8"
              width={4.8}
              len={800}
              delay={0}
              dur={1.55}
              staticMode={staticMode}
            />
            <CrayonPath
              d="M112 278 L66 350 Q210 318 354 350 L308 278"
              color="#E4F1F6"
              width={4.0}
              len={490}
              delay={0.68}
              dur={1.25}
              staticMode={staticMode}
            />
            {/* Delicate garland zig-zags */}
            <CrayonPath
              d="M174 176 Q210 198 246 176 M146 226 Q210 256 274 226"
              color="#FBE8AE"
              width={3.0}
              len={240}
              delay={1.08}
              dur={0.9}
              staticMode={staticMode}
            />
            <ChalkStar x={210} y={52} scale={1.48} fill="#FBE69A" delay={1.32} staticMode={staticMode} />
            <ChalkStar x={122} y={142} scale={0.85} fill="#FFFFFF" delay={1.52} staticMode={staticMode} />
            <ChalkStar x={298} y={128} scale={0.92} fill="#F7D5E2" delay={1.6} staticMode={staticMode} />
            {/* Falling crayon snow specks */}
            {!staticMode &&
              [
                { x: 94, y: 102, dx: '12px', dl: '0s' },
                { x: 146, y: 78, dx: '-8px', dl: '1.1s' },
                { x: 274, y: 84, dx: '10px', dl: '0.6s' },
                { x: 332, y: 176, dx: '-10px', dl: '1.8s' },
                { x: 112, y: 214, dx: '8px', dl: '2.2s' },
                { x: 318, y: 266, dx: '-12px', dl: '0.9s' },
              ].map((s, i) => (
                <circle
                  key={i}
                  cx={s.x}
                  cy={s.y}
                  r={2.8 + (i % 2)}
                  fill="#FFFDF8"
                  className="snow-speck"
                  style={{
                    animationDelay: s.dl,
                    ['--speck-dx' as string]: s.dx,
                  }}
                />
              ))}
          </g>
        )}

        {motif === 'cake' && (
          <g>
            {/* Three-tier glowing chalk birthday cake */}
            <CrayonPath
              d="M92 344 L328 344 L318 262 L102 262 Z"
              color="#FFF8EA"
              fill="#FFF8EA"
              fillOpacity={0.14}
              width={4.8}
              len={660}
              delay={0}
              dur={1.3}
              staticMode={staticMode}
            />
            <CrayonPath
              d="M126 262 L294 262 L288 194 L132 194 Z"
              color="#FFE4EC"
              fill="#FFE4EC"
              fillOpacity={0.18}
              width={4.5}
              len={490}
              delay={0.38}
              dur={1.1}
              staticMode={staticMode}
            />
            <CrayonPath
              d="M160 194 L260 194 L256 140 L164 140 Z"
              color="#FFF8EA"
              fill="#FFF8EA"
              fillOpacity={0.16}
              width={4.2}
              len={340}
              delay={0.68}
              dur={0.95}
              staticMode={staticMode}
            />
            {/* Scalloped frosting swags */}
            <CrayonPath
              d="M104 282 Q132 302 158 282 Q184 302 210 282 Q236 302 262 282 Q288 302 316 282"
              color="#FDE8EE"
              width={3.6}
              len={280}
              delay={0.95}
              dur={0.85}
              staticMode={staticMode}
            />
            {/* Candle & warm flickering glowing flame */}
            <CrayonPath
              d="M210 140 L210 86"
              color="#FBE5A2"
              width={6.5}
              len={65}
              delay={1.08}
              dur={0.55}
              staticMode={staticMode}
            />
            <g className={staticMode ? undefined : 'bloom-in'} style={staticMode ? undefined : bloomVars(1.38)}>
              <circle cx="210" cy="70" r="24" fill="#FFF2B0" opacity="0.28" />
              <path
                d="M210 46 C195 66, 198 84, 210 86 C222 84, 225 66, 210 46 Z"
                fill="#FFF4AE"
                className={staticMode ? undefined : 'flame-flicker'}
              />
            </g>
            {/* Berry dots */}
            {[
              { x: 146, y: 204 },
              { x: 210, y: 208 },
              { x: 274, y: 204 },
              { x: 178, y: 148 },
              { x: 242, y: 148 },
            ].map((b, i) => (
              <circle
                key={i}
                cx={b.x}
                cy={b.y}
                r="5.5"
                fill="#F78EA8"
                className={staticMode ? undefined : 'bloom-in'}
                style={staticMode ? undefined : bloomVars(1.2 + i * 0.06)}
              />
            ))}
            <ChalkStar x={108} y={138} scale={0.9} fill="#FFF7D6" delay={1.55} staticMode={staticMode} />
            <ChalkStar x={312} y={142} scale={1.0} fill="#FFE0EC" delay={1.65} staticMode={staticMode} />
          </g>
        )}

        {motif === 'cone' && (
          <g>
            {/* Waffle cone */}
            <CrayonPath
              d="M148 228 L210 390 L272 228"
              color="#F6D7A4"
              width={5.0}
              len={370}
              delay={0}
              dur={1.2}
              staticMode={staticMode}
            />
            <CrayonPath
              d="M166 272 L244 252 M180 314 L232 296 M192 348 L224 334 M192 252 L238 308 M174 290 L218 352"
              color="#F6D7A4"
              width={2.6}
              len={340}
              delay={0.48}
              dur={0.95}
              opacity={0.78}
              staticMode={staticMode}
            />
            {/* Swirled pastel berry ice-cream scoop */}
            <CrayonPath
              d="M142 224 C120 176, 160 124, 210 124 C260 124, 300 176, 278 224 Q244 248 210 226 Q176 248 142 224 Z"
              color="#F8BCD0"
              fill="#F8BCD0"
              fillOpacity={0.22}
              width={5.2}
              len={560}
              delay={0.42}
              dur={1.35}
              staticMode={staticMode}
            />
            {/* Glossy cherry & stem */}
            <CrayonPath
              d="M210 92 Q228 60, 248 56"
              color="#CBE8BA"
              width={3.4}
              len={65}
              delay={1.2}
              dur={0.5}
              staticMode={staticMode}
            />
            <g className={staticMode ? undefined : 'bloom-in'} style={staticMode ? undefined : bloomVars(1.18)}>
              <circle cx="210" cy="106" r="19" fill="#E589A8" stroke="#FFF4F8" strokeWidth="3" />
              <circle cx="204" cy="99" r="4.5" fill="#FFFFFF" opacity="0.7" />
            </g>
            {/* Pastel sprinkles */}
            <CrayonSpecks
              staticMode={staticMode}
              points={[
                { x: 178, y: 172, r: 3.4, c: '#FFF2A8', dl: 0.2 },
                { x: 236, y: 162, r: 3.2, c: '#B8EAF2', dl: 0.8 },
                { x: 210, y: 192, r: 3.4, c: '#C7F0C4', dl: 1.3 },
                { x: 248, y: 198, r: 3.0, c: '#FFF2A8', dl: 0.6 },
              ]}
            />
            <ChalkStar x={120} y={118} scale={0.95} fill="#FFF2B8" delay={1.5} staticMode={staticMode} />
            <ChalkStar x={304} y={132} scale={1.08} fill="#D9F1E8" delay={1.6} staticMode={staticMode} />
          </g>
        )}

        {motif === 'fountain' && (
          <g>
            {/* Stone basin */}
            <CrayonPath
              d="M90 318 Q210 358 330 318 L308 286 Q210 314 112 286 Z"
              color="#F2F7F6"
              fill="#CFE8EE"
              fillOpacity={0.14}
              width={4.6}
              len={660}
              delay={0}
              dur={1.25}
              staticMode={staticMode}
            />
            {/* Pillar & top cup */}
            <CrayonPath
              d="M210 314 L210 130 M176 172 Q210 192 244 172"
              color="#F2F7F6"
              width={5.4}
              len={290}
              delay={0.3}
              dur={1.0}
              staticMode={staticMode}
            />
            {/* Arching glowing water jets */}
            {[
              'M210 130 C152 80, 110 156, 110 292',
              'M210 130 C268 80, 310 156, 310 292',
              'M210 166 C170 142, 150 198, 148 298',
              'M210 166 C250 142, 270 198, 272 298',
            ].map((d, i) => (
              <CrayonPath
                key={i}
                d={d}
                color="#C5E7F0"
                width={4.0}
                len={340}
                delay={0.62 + i * 0.12}
                dur={1.2}
                staticMode={staticMode}
              />
            ))}
            {/* Rising sparkling water mist droplets */}
            {!staticMode &&
              [
                { x: 132, y: 274, dx: '-6px', dl: '0s' },
                { x: 288, y: 272, dx: '8px', dl: '0.7s' },
                { x: 210, y: 122, dx: '4px', dl: '1.3s' },
                { x: 170, y: 282, dx: '-5px', dl: '1.9s' },
                { x: 252, y: 280, dx: '6px', dl: '0.4s' },
              ].map((m, i) => (
                <circle
                  key={i}
                  cx={m.x}
                  cy={m.y}
                  r="3.2"
                  fill="#E4F7FB"
                  className="mist-rise"
                  style={{
                    animationDelay: m.dl,
                    ['--mist-dx' as string]: m.dx,
                  }}
                />
              ))}
            <ChalkStar x={210} y={82} scale={1.0} fill="#FFF7D6" delay={1.5} staticMode={staticMode} />
            <ChalkStar x={108} y={138} scale={0.85} fill="#E6F4FA" delay={1.6} staticMode={staticMode} />
          </g>
        )}

        {motif === 'rose' && (
          <g>
            {/* Base stand */}
            <CrayonPath
              d="M108 348 L312 348"
              color="#F5F3FA"
              width={5.6}
              len={220}
              delay={0}
              dur={0.75}
              staticMode={staticMode}
            />
            {/* Glass cloche bell jar */}
            <CrayonPath
              d="M126 348 L126 206 A84 84 0 0 1 294 206 L294 348"
              color="#D8E3F6"
              fill="#DCE8FA"
              fillOpacity={0.09}
              width={4.2}
              len={640}
              delay={0.22}
              dur={1.45}
              staticMode={staticMode}
            />
            {/* Curved glass reflection glint */}
            <CrayonPath
              d="M150 218 A62 62 0 0 1 178 158"
              color="#FFFFFF"
              width={2.6}
              len={90}
              delay={0.88}
              dur={0.7}
              opacity={0.72}
              staticMode={staticMode}
            />
            {/* Stem & leaves growing up inside glass */}
            <CrayonPath
              d="M210 344 L210 198"
              color="#BFE0BA"
              width={4.6}
              len={160}
              delay={0.68}
              dur={0.9}
              staticMode={staticMode}
            />
            <CrayonPath
              d="M210 280 C174 264, 170 238, 198 246 M210 264 C246 248, 250 224, 222 232"
              color="#BFE0BA"
              width={3.8}
              len={140}
              delay={0.92}
              dur={0.85}
              staticMode={staticMode}
            />
            {/* Blooming swirled rose */}
            <g className={staticMode ? undefined : 'bloom-in'} style={staticMode ? undefined : bloomVars(1.12)}>
              <circle
                cx="210"
                cy="176"
                r="31"
                fill="#EFAAC4"
                fillOpacity="0.32"
                stroke="#F9C4D7"
                strokeWidth="4.6"
              />
              <path
                d="M194 178 C202 160, 220 160, 225 178 C218 194, 198 194, 203 174"
                stroke="#FFE8F0"
                strokeWidth="3.6"
              />
              <path
                d="M204 175 C208 168, 214 168, 216 175"
                stroke="#FFFFFF"
                strokeWidth="2.4"
              />
            </g>
            {/* Tiny floating glowing heart near base */}
            <path
              d="M210 326 C202 318, 192 324, 198 334 L210 344 L222 334 C228 324, 218 318, 210 326 Z"
              fill="#F7C4D8"
              opacity="0.88"
              className={staticMode ? undefined : 'bloom-in'}
              style={staticMode ? undefined : bloomVars(1.45)}
            />
            <ChalkStar x={144} y={108} scale={0.96} fill="#FFF7D6" delay={1.5} staticMode={staticMode} />
            <ChalkStar x={288} y={118} scale={1.08} fill="#E6F4FA" delay={1.6} staticMode={staticMode} />
            <CrayonSpecks
              staticMode={staticMode}
              points={[
                { x: 162, y: 298, r: 2.2, c: '#FFF5CA', dl: 0.3 },
                { x: 262, y: 288, r: 2.4, c: '#F9C4D7', dl: 1.0 },
                { x: 244, y: 146, r: 2.0, c: '#FFFFFF', dl: 1.6 },
              ]}
            />
          </g>
        )}
      </g>

      {/* Poetic tiny handwritten notes inside the scene matching IMG_5436 */}
      {showNotes && (
        <g
          fill="#FFFDF8"
          fontFamily="'Mystery Quest', 'Cormorant Garamond', Georgia, serif"
          fontSize="13.5"
          fontStyle="italic"
          letterSpacing="0.4"
        >
          {motif === 'branch' && (
            <>
              <text x="34" y="96" className={noteClass} style={whisperVars(1.6, 0.86)}>
                after the rain
              </text>
              <text x="278" y="388" className={noteClass} style={whisperVars(1.85, 0.82)}>
                collected along the way
              </text>
            </>
          )}
          {motif === 'bouquet' && (
            <text x="274" y="388" className={noteClass} style={whisperVars(1.75, 0.88)}>
              grown with love
            </text>
          )}
          {motif === 'catstar' && (
            <text x="266" y="388" className={noteClass} style={whisperVars(1.75, 0.88)}>
              a birthday wish
            </text>
          )}
          {motif === 'firework' && (
            <text x="296" y="386" className={noteClass} style={whisperVars(1.75, 0.88)}>
              Make a wish
            </text>
          )}
          {motif === 'xmas' && (
            <>
              <text x="296" y="102" className={noteClass} style={whisperVars(1.6, 0.85)}>
                first snow
              </text>
              <text x="242" y="388" className={noteClass} style={whisperVars(1.85, 0.85)}>
                higher, a little closer
              </text>
            </>
          )}
          {motif === 'cake' && (
            <text x="268" y="388" className={noteClass} style={whisperVars(1.75, 0.88)}>
              one warm candle
            </text>
          )}
          {motif === 'cone' && (
            <text x="252" y="388" className={noteClass} style={whisperVars(1.75, 0.86)}>
              two scoops of summer
            </text>
          )}
          {motif === 'fountain' && (
            <text x="282" y="388" className={noteClass} style={whisperVars(1.75, 0.86)}>
              by the fountain
            </text>
          )}
          {motif === 'rose' && (
            <text x="278" y="388" className={noteClass} style={whisperVars(1.75, 0.86)}>
              one quiet wish
            </text>
          )}
        </g>
      )}
    </svg>
  );
}

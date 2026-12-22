import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { assetUrl } from '../lib/publicUrl';

interface BubbleCoverProps {
  onEnter: () => void;
  ambientMuted: boolean;
  onToggleAmbient: () => void;
}

const SPARKLES = [
  { top: '12%', left: '14%', size: 18, delay: '0s', duration: '3.9s' },
  { top: '16%', left: '84%', size: 16, delay: '1.0s', duration: '4.6s' },
  { top: '28%', left: '22%', size: 11, delay: '0.5s', duration: '4.2s' },
  { top: '34%', left: '78%', size: 13, delay: '1.6s', duration: '5.0s' },
  { top: '64%', left: '12%', size: 14, delay: '0.3s', duration: '4.5s' },
  { top: '72%', left: '88%', size: 12, delay: '1.9s', duration: '4.1s' },
];

interface FoilLetterSpec {
  ch: string;
  x: number;
  y: number;
  rot: number;
  scale?: number;
  size: number;
}

const LINE_ONE_LETTERS: FoilLetterSpec[] = [
  { ch: 'Q', x: 258, y: 116, rot: -6, size: 126 },
  { ch: 'I', x: 356, y: 108, rot: 4, size: 124 },
  { ch: 'Y', x: 432, y: 114, rot: -4, size: 126 },
  { ch: 'I', x: 520, y: 109, rot: 6, size: 124 },
];

const LINE_TWO_LETTERS: FoilLetterSpec[] = [
  { ch: 'M', x: 146, y: 220, rot: -5, size: 106 },
  { ch: 'E', x: 236, y: 214, rot: 3, size: 104 },
  { ch: 'M', x: 320, y: 222, rot: -3, size: 106 },
  { ch: 'O', x: 414, y: 216, rot: 4, size: 106 },
  { ch: 'R', x: 496, y: 219, rot: -4, size: 106 },
  { ch: 'I', x: 560, y: 214, rot: 5, size: 104 },
  { ch: 'E', x: 616, y: 219, rot: -3, size: 104 },
  { ch: 'S', x: 688, y: 216, rot: 5, size: 106 },
];

/** Glossy 3D chrome-pink inflated foil balloon typography inspired directly by image 997 (BUBBLE GUM) */
function FoilBalloonTitle() {
  return (
    <div className="relative mx-auto w-full max-w-[740px] select-none">
      <svg
        viewBox="0 0 840 284"
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="QIYI MEMORIES"
      >
        <defs>
          {/* Liquid-chrome rose-gold foil gradient mimicking the metallic folds in image 997 */}
          <linearGradient id="foilPinkChrome" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="14%" stopColor="#FDE2EE" />
            <stop offset="30%" stopColor="#E192B2" />
            <stop offset="44%" stopColor="#8F3C60" />
            <stop offset="56%" stopColor="#FCE0EC" />
            <stop offset="70%" stopColor="#D67C9F" />
            <stop offset="84%" stopColor="#7C2F51" />
            <stop offset="100%" stopColor="#F4BDD4" />
          </linearGradient>

          {/* Soft vertical mirror sheen for inner gloss layer */}
          <linearGradient id="foilLiquidGloss" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="22%" stopColor="#FFF0F6" stopOpacity="0.35" />
            <stop offset="48%" stopColor="#9A456A" stopOpacity="0.22" />
            <stop offset="68%" stopColor="#FFFFFF" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.18" />
          </linearGradient>

          {/* True 3D inflated foil balloon bevel + specular reflection filter */}
          <filter id="balloon3d" x="-22%" y="-22%" width="144%" height="148%" colorInterpolationFilters="sRGB">
            {/* Create rounded puffy height map from alpha */}
            <feGaussianBlur in="SourceAlpha" stdDeviation="5.5" result="blurAlpha" />
            {/* Primary top-left bright studio highlight */}
            <feSpecularLighting
              in="blurAlpha"
              surfaceScale="8.5"
              specularConstant="1.65"
              specularExponent="22"
              lightingColor="#FFF6FA"
              result="specTop"
            >
              <feDistantLight azimuth="235" elevation="52" />
            </feSpecularLighting>
            <feComposite in="specTop" in2="SourceAlpha" operator="in" result="specTopClipped" />

            {/* Secondary bottom-right mint/rose rim bounce light */}
            <feSpecularLighting
              in="blurAlpha"
              surfaceScale="6.5"
              specularConstant="1.05"
              specularExponent="18"
              lightingColor="#FFE5F1"
              result="specRim"
            >
              <feDistantLight azimuth="48" elevation="28" />
            </feSpecularLighting>
            <feComposite in="specRim" in2="SourceAlpha" operator="in" result="specRimClipped" />

            {/* Combine painted foil gradient + glossy specular reflections */}
            <feBlend in="SourceGraphic" in2="specTopClipped" mode="screen" result="gloss1" />
            <feBlend in="gloss1" in2="specRimClipped" mode="screen" result="litBalloon" />

            {/* Crisp soft outer shadow for floating elevation over the flower boat sky */}
            <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#5C2A41" floodOpacity="0.34" />
            <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#FFFFFF" floodOpacity="0.55" />
          </filter>

          {/* Iridescent soap bubble radial gradient with mint/rose Fresnel rim */}
          <radialGradient id="soapBubble997" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="32%" stopColor="#EFFAFF" stopOpacity="0.14" />
            <stop offset="68%" stopColor="#F8CCE4" stopOpacity="0.28" />
            <stop offset="86%" stopColor="#B8F4E2" stopOpacity="0.62" />
            <stop offset="96%" stopColor="#E6B2DC" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.94" />
          </radialGradient>

          {/* Beveled metallic mint-silver foil star matching image 997 */}
          <linearGradient id="mintFoilStar" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="38%" stopColor="#C8EAE0" />
            <stop offset="68%" stopColor="#7DA79D" />
            <stop offset="100%" stopColor="#E7F6F1" />
          </linearGradient>

          <filter id="starBevel" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="sb" />
            <feSpecularLighting in="sb" surfaceScale="5" specularConstant="1.5" specularExponent="16" lightingColor="#FFFFFF" result="ss">
              <feDistantLight azimuth="225" elevation="56" />
            </feSpecularLighting>
            <feComposite in="ss" in2="SourceAlpha" operator="in" result="ssc" />
            <feBlend in="SourceGraphic" in2="ssc" mode="screen" result="starLit" />
            <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#4E6B64" floodOpacity="0.32" />
          </filter>
        </defs>

        {/* Line 1: QIYI — individually tilted 3D inflated chrome-pink foil letters */}
        <g filter="url(#balloon3d)">
          {LINE_ONE_LETTERS.map((l, idx) => (
            <g key={`l1-${idx}`} transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`}>
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fontFamily="'Baloo 2', 'Fredoka', sans-serif"
                fontSize={l.size}
                fontWeight="800"
                fill="url(#foilPinkChrome)"
                stroke="#A44D71"
                strokeWidth="5"
                strokeLinejoin="round"
                paintOrder="stroke fill"
              >
                {l.ch}
              </text>
              <text
                x="0"
                y="-1.5"
                textAnchor="middle"
                fontFamily="'Baloo 2', 'Fredoka', sans-serif"
                fontSize={l.size}
                fontWeight="800"
                fill="none"
                stroke="url(#foilLiquidGloss)"
                strokeWidth="3.8"
                strokeLinejoin="round"
                opacity="0.9"
              >
                {l.ch}
              </text>
            </g>
          ))}
        </g>

        {/* Line 2: MEMORIES — playfully staggered & puffed */}
        <g filter="url(#balloon3d)">
          {LINE_TWO_LETTERS.map((l, idx) => (
            <g key={`l2-${idx}`} transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`}>
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fontFamily="'Baloo 2', 'Fredoka', sans-serif"
                fontSize={l.size}
                fontWeight="800"
                fill="url(#foilPinkChrome)"
                stroke="#9C4569"
                strokeWidth="4.6"
                strokeLinejoin="round"
                paintOrder="stroke fill"
              >
                {l.ch}
              </text>
              <text
                x="0"
                y="-1.2"
                textAnchor="middle"
                fontFamily="'Baloo 2', 'Fredoka', sans-serif"
                fontSize={l.size}
                fontWeight="800"
                fill="none"
                stroke="url(#foilLiquidGloss)"
                strokeWidth="3.2"
                strokeLinejoin="round"
                opacity="0.88"
              >
                {l.ch}
              </text>
            </g>
          ))}
        </g>

        {/* Metallic mint-silver 3D foil stars clustered just like image 997 */}
        <g filter="url(#starBevel)">
          <path
            d="M0 -24 L6.5 -7.5 L24 -5.5 L10.5 6 L14.5 23 L0 13.5 L-14.5 23 L-10.5 6 L-24 -5.5 L-6.5 -7.5 Z"
            transform="translate(152 104) rotate(-16) scale(0.95)"
            fill="url(#mintFoilStar)"
            className="sparkle-twinkle"
            style={{ animationDuration: '4.1s' }}
          />
          <path
            d="M0 -24 L6.5 -7.5 L24 -5.5 L10.5 6 L14.5 23 L0 13.5 L-14.5 23 L-10.5 6 L-24 -5.5 L-6.5 -7.5 Z"
            transform="translate(658 68) rotate(14) scale(0.86)"
            fill="url(#mintFoilStar)"
            className="sparkle-twinkle"
            style={{ animationDuration: '4.8s', animationDelay: '0.7s' }}
          />
          <path
            d="M0 -24 L6.5 -7.5 L24 -5.5 L10.5 6 L14.5 23 L0 13.5 L-14.5 23 L-10.5 6 L-24 -5.5 L-6.5 -7.5 Z"
            transform="translate(744 176) rotate(-14) scale(0.82)"
            fill="url(#mintFoilStar)"
            className="sparkle-twinkle"
            style={{ animationDuration: '3.8s', animationDelay: '1.2s' }}
          />
          <path
            d="M0 -24 L6.5 -7.5 L24 -5.5 L10.5 6 L14.5 23 L0 13.5 L-14.5 23 L-10.5 6 L-24 -5.5 L-6.5 -7.5 Z"
            transform="translate(722 238) rotate(18) scale(0.62)"
            fill="url(#mintFoilStar)"
            className="sparkle-twinkle"
            style={{ animationDuration: '4.4s', animationDelay: '1.7s' }}
          />
        </g>

        {/* Iridescent 4-point foil glint stars */}
        <path
          d="M712 108 L716 122 L730 126 L716 130 L712 144 L708 130 L694 126 L708 122 Z"
          fill="#FAD2E4"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          className="sparkle-twinkle"
          style={{ animationDuration: '3.6s', animationDelay: '0.4s' }}
        />

        {/* Iridescent translucent soap bubbles overlapping the foil letters (exact 997 rhythm) */}
        <g className="bubble-float" style={{ animationDuration: '6.1s' }}>
          <circle cx="192" cy="212" r="46" fill="url(#soapBubble997)" />
          <path
            d="M167 191 A30 30 0 0 1 200 179"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            opacity="0.92"
          />
          <path
            d="M214 238 A26 26 0 0 1 194 247"
            fill="none"
            stroke="#B6F4E3"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.72"
          />
          <circle cx="216" cy="236" r="5" fill="#FFFFFF" opacity="0.78" />
        </g>

        <g className="bubble-float" style={{ animationDuration: '7.1s', animationDelay: '0.9s' }}>
          <circle cx="586" cy="64" r="34" fill="url(#soapBubble997)" />
          <path
            d="M568 49 A22 22 0 0 1 592 40"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.9"
          />
          <circle cx="603" cy="80" r="4" fill="#FFFFFF" opacity="0.7" />
        </g>

        <g className="bubble-float" style={{ animationDuration: '5.5s', animationDelay: '1.5s' }}>
          <circle cx="536" cy="248" r="22" fill="url(#soapBubble997)" />
          <path
            d="M524 238 A13 13 0 0 1 539 233"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.88"
          />
        </g>

        <g className="bubble-float" style={{ animationDuration: '6.6s', animationDelay: '0.5s' }}>
          <circle cx="136" cy="68" r="14" fill="url(#soapBubble997)" />
          <circle cx="131" cy="63" r="2.8" fill="#FFFFFF" opacity="0.88" />
        </g>
      </svg>
    </div>
  );
}

export function BubbleCover({ onEnter, ambientMuted, onToggleAmbient }: BubbleCoverProps) {
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-[#C7DEE8]">
      {/* Dreamy oil-painted bunny rowing flower boat */}
      <img
        src={assetUrl('/src/assets/images/oil_cover_bunny_boat_1797936212670.jpg')}
        alt="油画风格的小兔子划着鲜花小船"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Ethereal luminous sky haze */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#DCECF5]/38 via-transparent to-[#F4E6E8]/28" />

      {/* Drifting sparkles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {SPARKLES.map((s, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            className="sparkle-twinkle absolute text-[#FFF9E3]"
            style={{
              top: s.top,
              left: s.left,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
              animationDuration: s.duration,
            }}
          >
            <path
              fill="currentColor"
              d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z"
            />
          </svg>
        ))}
      </div>

      {/* Top ambient audio toggle */}
      <div className="relative z-10 flex items-center justify-end px-6 py-5 md:px-10">
        <button
          type="button"
          onClick={onToggleAmbient}
          aria-label={ambientMuted ? '开启轻柔环境音' : '静音环境音'}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/75 bg-[#FFFDF8]/72 px-4 py-1.5 text-xs font-medium text-[#465359] shadow-sm backdrop-blur-md transition hover:bg-[#FFFDF8] whitespace-nowrap shrink-0"
        >
          {ambientMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          <span>{ambientMuted ? '环境音静音' : '雪夜微风中'}</span>
        </button>
      </div>

      {/* Upper 3D foil balloon title + bottom entry button leaving bunny flower boat unobstructed */}
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] max-w-5xl flex-col items-center justify-between px-4 pb-12 pt-0 text-center md:pb-16">
        <div className="flex w-full flex-col items-center">
          <FoilBalloonTitle />
          <p className="font-storybook -mt-1 text-[clamp(1.05rem,2.3vw,1.6rem)] tracking-[0.06em] text-[#455E61] drop-shadow-[0_1px_12px_rgba(255,255,255,0.96)]">
            house of dreamers · 栖忆
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <p className="font-diary rounded-full border border-white/75 bg-[#FFFDF8]/68 px-5 py-1.5 text-sm text-[#3E3934] backdrop-blur-md md:text-[15px]">
            留一片干净的花园，等你亲手种下每一天。
          </p>

          <button
            type="button"
            onClick={onEnter}
            className="group inline-flex min-h-[50px] items-center gap-3 rounded-full border-2 border-white/95 bg-gradient-to-b from-[#FFFDF9] to-[#F7ECDA] px-9 py-3 text-sm font-semibold tracking-wide text-[#4D4036] shadow-[0_14px_36px_rgba(110,92,82,0.28)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E598B3] whitespace-nowrap shrink-0"
          >
            <span className="font-bubble text-xs tracking-[0.12em] text-[#C97B97]">
              ENTER DREAM
            </span>
            <span aria-hidden="true" className="text-[#C7B7A5]">|</span>
            <span>开启回忆</span>
            <ArrowRight className="h-4 w-4 text-[#7D9171] transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
}

import React, { useEffect, useState } from 'react';
import { GrowthStage, PetMoodAnim, PetSpecies } from '../game/types';

interface PetCharacterProps {
  species: PetSpecies;
  mood?: PetMoodAnim;
  stage?: GrowthStage;
  accessory?: string | null;
  size?: number;
  className?: string;
  lookOffset?: { x: number; y: number };
  interactive?: boolean;
  onClick?: () => void;
  showShadow?: boolean;
  dirtyLevel?: number; // 0 = clean, 1 = very dirty
}

interface Palette {
  bodyLight: string;
  bodyMain: string;
  bodyDark: string;
  belly: string;
  earInner: string;
  accent: string;
  eyeColor: string;
  blush: string;
  nose: string;
}

const PALETTES: Record<PetSpecies, Palette> = {
  cat: {
    bodyLight: '#FFE7B5',
    bodyMain: '#F8BE73',
    bodyDark: '#DE8F3F',
    belly: '#FFF8EB',
    earInner: '#FFADBC',
    accent: '#D97728',
    eyeColor: '#2B2030',
    blush: '#FF8DA1',
    nose: '#F472B6',
  },
  dog: {
    bodyLight: '#FFE2A6',
    bodyMain: '#EEAE5C',
    bodyDark: '#C97B2E',
    belly: '#FFF6E0',
    earInner: '#B46224',
    accent: '#9E4D19',
    eyeColor: '#2D1D14',
    blush: '#FF9087',
    nose: '#3C271E',
  },
  rabbit: {
    bodyLight: '#FFFFFF',
    bodyMain: '#F7EFF5',
    bodyDark: '#DFCFD9',
    belly: '#FFFFFF',
    earInner: '#FFAEC9',
    accent: '#F497B8',
    eyeColor: '#36263A',
    blush: '#FF9BB8',
    nose: '#F472B6',
  },
  panda: {
    bodyLight: '#FFFFFF',
    bodyMain: '#F5F6F8',
    bodyDark: '#D8DDE6',
    belly: '#FFFFFF',
    earInner: '#363C4A',
    accent: '#2D313D',
    eyeColor: '#1E212B',
    blush: '#FF9EB0',
    nose: '#2D313D',
  },
  fox: {
    bodyLight: '#FFC287',
    bodyMain: '#F27D3B',
    bodyDark: '#C6521B',
    belly: '#FFF4E6',
    earInner: '#4A2B26',
    accent: '#FFFFFF',
    eyeColor: '#1F3A2E',
    blush: '#FF8A8A',
    nose: '#342220',
  },
  dragon: {
    bodyLight: '#A8F5DF',
    bodyMain: '#47C9B0',
    bodyDark: '#238F82',
    belly: '#FFF1BF',
    earInner: '#FF9987',
    accent: '#FBBF24',
    eyeColor: '#242C4F',
    blush: '#FF9B9B',
    nose: '#1C6E66',
  },
};

const ANIM_CLASS: Record<PetMoodAnim, string> = {
  idle: 'anim-idle',
  happy: 'anim-happy',
  eat: 'anim-eat',
  bathe: 'anim-bathe',
  sleep: 'anim-sleep',
  play: 'anim-play',
  petted: 'anim-petted',
  sad: 'anim-sad',
};

export const PetCharacter: React.FC<PetCharacterProps> = ({
  species,
  mood = 'idle',
  stage = 'Baby',
  accessory = null,
  size = 240,
  className = '',
  lookOffset = { x: 0, y: 0 },
  interactive = false,
  onClick,
  showShadow = true,
  dirtyLevel = 0,
}) => {
  const [blinking, setBlinking] = useState(false);
  const p = PALETTES[species];
  const uid = `pet-${species}`;

  // Natural blinking loop
  useEffect(() => {
    if (mood === 'sleep') return;
    let timeoutId: number;
    const scheduleBlink = () => {
      const delay = 2400 + Math.random() * 2800;
      timeoutId = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 150);
      }, delay);
    };
    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, [mood]);

  const pupilX = Math.max(-4.5, Math.min(4.5, lookOffset.x * 4.5));
  const pupilY = Math.max(-3.5, Math.min(3.5, lookOffset.y * 3.5));

  const isClosedHappy = mood === 'petted' || mood === 'happy' || mood === 'bathe';
  const isSleeping = mood === 'sleep';
  const isSad = mood === 'sad';
  const isEating = mood === 'eat';
  const isAdult = stage === 'Adult';
  const isTeenOrUp = stage === 'Teen' || stage === 'Adult';

  const stageScale =
    stage === 'Baby' ? 0.9 : stage === 'Kid' ? 0.98 : stage === 'Teen' ? 1.05 : 1.1;

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative select-none flex items-center justify-center ${interactive ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `Pet your ${species}` : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
    >
      {/* Ground ambient occlusion shadow */}
      {showShadow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[5%] left-1/2 -translate-x-1/2 rounded-full transition-all duration-300"
          style={{
            width: `${56 * stageScale}%`,
            height: '11%',
            background:
              'radial-gradient(ellipse at center, rgba(45, 32, 65, 0.34) 0%, rgba(45, 32, 65, 0) 74%)',
          }}
        />
      )}

      {/* Adult magical sparkle aura */}
      {isAdult && (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <g className="anim-sparkle" style={{ transformOrigin: '36px 56px' }}>
            <path d="M36 44 L39 53 L48 56 L39 59 L36 68 L33 59 L24 56 L33 53 Z" fill="#FFE066" />
          </g>
          <g className="anim-sparkle" style={{ transformOrigin: '204px 66px', animationDelay: '0.8s' }}>
            <path d="M204 56 L206.5 63.5 L214 66 L206.5 68.5 L204 76 L201.5 68.5 L194 66 L201.5 63.5 Z" fill="#FFF3B0" />
          </g>
          <g className="anim-sparkle" style={{ transformOrigin: '196px 176px', animationDelay: '1.3s' }}>
            <path d="M196 168 L198 174 L204 176 L198 178 L196 184 L194 178 L188 176 L194 174 Z" fill="#A5F3FC" />
          </g>
        </svg>
      )}

      {/* Animated SVG Character */}
      <div
        className={`w-full h-full flex items-center justify-center ${ANIM_CLASS[mood]}`}
        style={{ transformOrigin: '50% 88%' }}
      >
        <svg
          viewBox="0 0 240 240"
          className="w-full h-full overflow-visible"
          style={{ transform: `scale(${stageScale})` }}
        >
          <defs>
            <radialGradient id={`${uid}-body`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor={p.bodyLight} />
              <stop offset="56%" stopColor={p.bodyMain} />
              <stop offset="100%" stopColor={p.bodyDark} />
            </radialGradient>

            <radialGradient id={`${uid}-head`} cx="34%" cy="24%" r="72%">
              <stop offset="0%" stopColor={p.bodyLight} />
              <stop offset="58%" stopColor={p.bodyMain} />
              <stop offset="100%" stopColor={p.bodyDark} />
            </radialGradient>

            <radialGradient id={`${uid}-belly`} cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="100%" stopColor={p.belly} />
            </radialGradient>

            <linearGradient id={`${uid}-wing`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFB09C" />
              <stop offset="100%" stopColor="#F06A7E" />
            </linearGradient>

            <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF08A" />
              <stop offset="55%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>

            <filter id={`${uid}-soft`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#2F2142" floodOpacity="0.16" />
            </filter>
          </defs>

          {/* BACK LAYER: Tails & Dragon Wings */}
          {species === 'cat' && (
            <g className="anim-tail" style={{ transformOrigin: '154px 176px' }}>
              <path
                d="M150 176 C188 182, 206 146, 188 118 C182 108, 170 112, 174 122 C184 142, 172 162, 148 160 Z"
                fill={`url(#${uid}-body)`}
              />
              <path
                d="M178 115 C186 112, 193 118, 188 128 C182 132, 174 126, 178 115 Z"
                fill={p.accent}
                opacity="0.7"
              />
            </g>
          )}

          {species === 'dog' && (
            <g className="anim-tail" style={{ transformOrigin: '152px 176px' }}>
              <path
                d="M150 174 C178 168, 196 144, 188 126 C184 118, 172 122, 172 132 C172 146, 162 158, 146 160 Z"
                fill={`url(#${uid}-body)`}
              />
            </g>
          )}

          {species === 'rabbit' && (
            <circle cx="164" cy="176" r="18" fill="#FFFFFF" filter={`url(#${uid}-soft)`} />
          )}

          {species === 'fox' && (
            <g className="anim-tail" style={{ transformOrigin: '148px 176px' }}>
              <path
                d="M148 178 C188 184, 214 148, 202 108 C186 116, 166 138, 144 160 Z"
                fill={`url(#${uid}-body)`}
              />
              <path
                d="M202 108 C206 122, 202 136, 192 144 C188 134, 190 120, 202 108 Z"
                fill="#FFFFFF"
              />
            </g>
          )}

          {species === 'dragon' && (
            <>
              <g className="anim-wing-l" style={{ transformOrigin: '84px 150px' }}>
                <path
                  d="M84 152 C48 120, 28 130, 34 154 C46 152, 54 162, 60 170 C68 160, 76 166, 86 164 Z"
                  fill={`url(#${uid}-wing)`}
                />
                <path
                  d="M84 152 C60 138, 44 140, 36 149"
                  fill="none"
                  stroke="#FFF3E0"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity="0.65"
                />
              </g>
              <g className="anim-wing-r" style={{ transformOrigin: '156px 150px' }}>
                <path
                  d="M156 152 C192 120, 212 130, 206 154 C194 152, 186 162, 180 170 C172 160, 164 166, 154 164 Z"
                  fill={`url(#${uid}-wing)`}
                />
                <path
                  d="M156 152 C180 138, 196 140, 204 149"
                  fill="none"
                  stroke="#FFF3E0"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity="0.65"
                />
              </g>
              <g className="anim-tail" style={{ transformOrigin: '150px 180px' }}>
                <path
                  d="M148 180 C178 190, 202 174, 206 154 C192 166, 172 168, 146 164 Z"
                  fill={`url(#${uid}-body)`}
                />
                <path d="M206 154 L214 144 L212 158 L200 160 Z" fill="#FBBF24" />
              </g>
            </>
          )}

          {/* MAIN PLUMP 3D BODY */}
          <g filter={`url(#${uid}-soft)`}>
            {/* Feet */}
            <ellipse
              cx="94"
              cy="202"
              rx="18"
              ry="11"
              fill={species === 'panda' ? p.accent : p.bodyDark}
            />
            <ellipse
              cx="146"
              cy="202"
              rx="18"
              ry="11"
              fill={species === 'panda' ? p.accent : p.bodyDark}
            />
            {/* Foot pads sheen */}
            <ellipse cx="90" cy="199" rx="7" ry="4" fill="#FFFFFF" opacity="0.24" />
            <ellipse cx="142" cy="199" rx="7" ry="4" fill="#FFFFFF" opacity="0.24" />

            {/* Torso */}
            <ellipse cx="120" cy="168" rx="48" ry="42" fill={`url(#${uid}-body)`} />

            {/* Belly */}
            <ellipse cx="120" cy="174" rx="31" ry="27" fill={`url(#${uid}-belly)`} />

            {/* Dragon tummy ridges */}
            {species === 'dragon' && (
              <g stroke="#E5B94C" strokeWidth="2.5" strokeLinecap="round" opacity="0.7">
                <path d="M98 166 Q120 174 142 166" fill="none" />
                <path d="M96 178 Q120 186 144 178" fill="none" />
                <path d="M102 190 Q120 196 138 190" fill="none" />
              </g>
            )}

            {/* Little arms / paws */}
            <ellipse
              cx="79"
              cy="168"
              rx="14"
              ry="20"
              transform="rotate(24 79 168)"
              fill={species === 'panda' ? p.accent : `url(#${uid}-body)`}
            />
            <ellipse
              cx="161"
              cy="168"
              rx="14"
              ry="20"
              transform="rotate(-24 161 168)"
              fill={species === 'panda' ? p.accent : `url(#${uid}-body)`}
            />
          </g>

          {/* NECK ACCESSORIES (Scarf / Bell Collar) */}
          {accessory === 'acc_scarf' && (
            <g>
              <path
                d="M78 142 Q120 158 162 142 Q160 154 120 162 Q80 154 78 142 Z"
                fill="#FF6B6B"
              />
              <path
                d="M92 149 Q120 158 148 149"
                fill="none"
                stroke="#FFE066"
                strokeWidth="3.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />
              <path
                d="M138 152 L152 184 L136 188 L126 156 Z"
                fill="#EE5253"
              />
              <line x1="133" y1="172" x2="147" y2="169" stroke="#FFE066" strokeWidth="3.5" />
            </g>
          )}

          {accessory === 'acc_bell' && (
            <g>
              <path
                d="M84 140 Q120 156 156 140"
                fill="none"
                stroke="#E11D48"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <circle cx="120" cy="153" r="10" fill={`url(#${uid}-gold)`} />
              <circle cx="117" cy="149" r="3" fill="#FFFFFF" opacity="0.65" />
              <circle cx="120" cy="155" r="2.2" fill="#8C5406" />
            </g>
          )}

          {/* EARS & HORNS (Behind/atop head) */}
          {species === 'cat' && (
            <>
              <g className="anim-ear" style={{ transformOrigin: '80px 76px' }}>
                <path d="M62 86 L68 38 L104 68 Z" fill={`url(#${uid}-head)`} />
                <path d="M70 78 L73 48 L96 68 Z" fill={p.earInner} />
              </g>
              <g className="anim-ear" style={{ transformOrigin: '160px 76px', animationDelay: '0.6s' }}>
                <path d="M178 86 L172 38 L136 68 Z" fill={`url(#${uid}-head)`} />
                <path d="M170 78 L167 48 L144 68 Z" fill={p.earInner} />
              </g>
            </>
          )}

          {species === 'dog' && (
            <>
              <ellipse
                cx="62"
                cy="102"
                rx="18"
                ry="34"
                transform="rotate(24 62 102)"
                fill={p.earInner}
              />
              <ellipse
                cx="178"
                cy="102"
                rx="18"
                ry="34"
                transform="rotate(-24 178 102)"
                fill={p.earInner}
              />
            </>
          )}

          {species === 'rabbit' && (
            <>
              <g className="anim-ear" style={{ transformOrigin: '92px 72px' }}>
                <ellipse
                  cx="88"
                  cy="42"
                  rx="16"
                  ry="40"
                  transform="rotate(-10 88 42)"
                  fill={`url(#${uid}-head)`}
                />
                <ellipse
                  cx="88"
                  cy="44"
                  rx="9"
                  ry="28"
                  transform="rotate(-10 88 44)"
                  fill={p.earInner}
                />
              </g>
              <g className="anim-ear" style={{ transformOrigin: '148px 72px', animationDelay: '0.5s' }}>
                <ellipse
                  cx="152"
                  cy="42"
                  rx="16"
                  ry="40"
                  transform="rotate(10 152 42)"
                  fill={`url(#${uid}-head)`}
                />
                <ellipse
                  cx="152"
                  cy="44"
                  rx="9"
                  ry="28"
                  transform="rotate(10 152 44)"
                  fill={p.earInner}
                />
              </g>
            </>
          )}

          {species === 'panda' && (
            <>
              <circle cx="72" cy="64" r="20" fill={p.accent} />
              <circle cx="168" cy="64" r="20" fill={p.accent} />
              <circle cx="67" cy="58" r="5" fill="#FFFFFF" opacity="0.2" />
              <circle cx="163" cy="58" r="5" fill="#FFFFFF" opacity="0.2" />
            </>
          )}

          {species === 'fox' && (
            <>
              <g className="anim-ear" style={{ transformOrigin: '78px 76px' }}>
                <path d="M58 90 L64 30 L108 66 Z" fill={`url(#${uid}-head)`} />
                <path d="M68 82 L71 42 L98 67 Z" fill="#FFF3E0" />
                <path d="M64 30 L74 44 L61 48 Z" fill={p.earInner} />
              </g>
              <g className="anim-ear" style={{ transformOrigin: '162px 76px', animationDelay: '0.7s' }}>
                <path d="M182 90 L176 30 L132 66 Z" fill={`url(#${uid}-head)`} />
                <path d="M172 82 L169 42 L142 67 Z" fill="#FFF3E0" />
                <path d="M176 30 L166 44 L179 48 Z" fill={p.earInner} />
              </g>
            </>
          )}

          {species === 'dragon' && (
            <>
              <path
                d="M84 68 C78 46, 68 38, 66 40 C62 48, 68 62, 74 74 Z"
                fill={`url(#${uid}-gold)`}
              />
              <path
                d="M156 68 C162 46, 172 38, 174 40 C178 48, 172 62, 166 74 Z"
                fill={`url(#${uid}-gold)`}
              />
              {isTeenOrUp && (
                <path
                  d="M114 52 L120 34 L126 52 Z"
                  fill="#FF9987"
                />
              )}
            </>
          )}

          {/* HEAD */}
          <g filter={`url(#${uid}-soft)`}>
            <ellipse cx="120" cy="102" rx="62" ry="52" fill={`url(#${uid}-head)`} />

            {/* Glossy 3D clay rim highlight */}
            <ellipse
              cx="98"
              cy="68"
              rx="22"
              ry="10"
              transform="rotate(-18 98 68)"
              fill="#FFFFFF"
              opacity="0.38"
            />

            {/* Species face markings */}
            {species === 'cat' && (
              <g fill={p.accent} opacity="0.65">
                <rect x="116" y="54" width="8" height="16" rx="4" />
                <rect x="103" y="57" width="6" height="12" rx="3" transform="rotate(-12 103 57)" />
                <rect x="131" y="57" width="6" height="12" rx="3" transform="rotate(12 131 57)" />
              </g>
            )}

            {species === 'fox' && (
              <path
                d="M64 106 Q92 98 120 124 Q148 98 176 106 Q168 148 120 152 Q72 148 64 106 Z"
                fill="#FFFFFF"
              />
            )}

            {species === 'panda' && (
              <>
                <ellipse
                  cx="92"
                  cy="102"
                  rx="18"
                  ry="15"
                  transform="rotate(-18 92 102)"
                  fill={p.accent}
                />
                <ellipse
                  cx="148"
                  cy="102"
                  rx="18"
                  ry="15"
                  transform="rotate(18 148 102)"
                  fill={p.accent}
                />
              </>
            )}

            {/* Soft muzzle highlight for dog/cat/dragon */}
            {(species === 'dog' || species === 'cat') && (
              <ellipse cx="120" cy="122" rx="22" ry="15" fill={p.belly} opacity="0.88" />
            )}

            {/* Rosy plush cheeks */}
            <ellipse cx="78" cy="120" rx="11" ry="6.5" fill={p.blush} opacity="0.48" />
            <ellipse cx="162" cy="120" rx="11" ry="6.5" fill={p.blush} opacity="0.48" />

            {/* Whiskers for cat/rabbit */}
            {(species === 'cat' || species === 'rabbit') && (
              <g stroke="#7A5B5B" strokeWidth="2" strokeLinecap="round" opacity="0.45">
                <line x1="68" y1="114" x2="48" y2="110" />
                <line x1="68" y1="122" x2="47" y2="124" />
                <line x1="172" y1="114" x2="192" y2="110" />
                <line x1="172" y1="122" x2="193" y2="124" />
              </g>
            )}

            {/* EYES */}
            {isSleeping ? (
              <g fill="none" stroke="#36283D" strokeWidth="4" strokeLinecap="round">
                <path d="M84 104 Q94 114 104 104" />
                <path d="M136 104 Q146 114 156 104" />
              </g>
            ) : isClosedHappy ? (
              <g fill="none" stroke={species === 'panda' ? '#FFFFFF' : '#36283D'} strokeWidth="4.5" strokeLinecap="round">
                <path d="M82 106 Q93 92 104 106" />
                <path d="M136 106 Q147 92 158 106" />
              </g>
            ) : blinking ? (
              <g stroke={species === 'panda' ? '#FFFFFF' : '#36283D'} strokeWidth="4" strokeLinecap="round">
                <line x1="82" y1="104" x2="104" y2="104" />
                <line x1="136" y1="104" x2="158" y2="104" />
              </g>
            ) : (
              <>
                {/* Left eye */}
                <g transform={`translate(${pupilX}, ${pupilY})`}>
                  <circle cx="94" cy="102" r="11.5" fill={p.eyeColor} />
                  {species === 'panda' && (
                    <circle cx="94" cy="102" r="12.5" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.22" />
                  )}
                  <circle cx="90" cy="97" r="4.2" fill="#FFFFFF" />
                  <circle cx="98" cy="106" r="2" fill="#FFFFFF" opacity="0.85" />
                </g>
                {/* Right eye */}
                <g transform={`translate(${pupilX}, ${pupilY})`}>
                  <circle cx="146" cy="102" r="11.5" fill={p.eyeColor} />
                  {species === 'panda' && (
                    <circle cx="146" cy="102" r="12.5" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.22" />
                  )}
                  <circle cx="142" cy="97" r="4.2" fill="#FFFFFF" />
                  <circle cx="150" cy="106" r="2" fill="#FFFFFF" opacity="0.85" />
                </g>
              </>
            )}

            {/* Star Shades accessory */}
            {accessory === 'acc_glasses' && !isSleeping && (
              <g>
                <line x1="109" y1="102" x2="131" y2="102" stroke="#1E1B2E" strokeWidth="4" />
                <rect x="74" y="88" width="38" height="26" rx="11" fill="#1E1B2E" opacity="0.9" />
                <rect x="128" y="88" width="38" height="26" rx="11" fill="#1E1B2E" opacity="0.9" />
                <line x1="82" y1="95" x2="94" y2="107" stroke="#A5F3FC" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
                <line x1="136" y1="95" x2="148" y2="107" stroke="#A5F3FC" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
              </g>
            )}

            {/* Nose */}
            {species === 'dragon' ? (
              <g fill={p.nose}>
                <circle cx="114" cy="116" r="2.6" />
                <circle cx="126" cy="116" r="2.6" />
              </g>
            ) : (
              <path
                d="M113 114 Q120 110 127 114 Q125 121 120 122 Q115 121 113 114 Z"
                fill={p.nose}
              />
            )}

            {/* Mouth */}
            {isEating ? (
              <ellipse cx="120" cy="130" rx="11" ry="9" fill="#9E344B" />
            ) : isSad ? (
              <path
                d="M108 134 Q120 124 132 134"
                fill="none"
                stroke="#4D353C"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ) : isSleeping ? (
              <circle cx="120" cy="129" r="3.5" fill="#4D353C" opacity="0.65" />
            ) : mood === 'happy' || mood === 'play' || mood === 'petted' ? (
              <g>
                <path
                  d="M106 126 Q120 144 134 126 Z"
                  fill="#FF6B8A"
                  stroke="#4D353C"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
              </g>
            ) : (
              <path
                d="M108 126 Q114 133 120 127 Q126 133 132 126"
                fill="none"
                stroke="#4D353C"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>

          {/* HEAD ACCESSORIES */}
          {accessory === 'acc_flower_crown' && (
            <g transform="translate(0, -2)">
              <path
                d="M80 62 Q120 50 160 62"
                fill="none"
                stroke="#4ADE80"
                strokeWidth="6"
                strokeLinecap="round"
              />
              {[86, 108, 132, 154].map((cx, i) => (
                <g key={cx} transform={`translate(${cx}, ${i === 1 || i === 2 ? 54 : 60})`}>
                  <circle cx="0" cy="-6" r="5" fill={i % 2 === 0 ? '#FFFFFF' : '#FF8FAB'} />
                  <circle cx="6" cy="0" r="5" fill={i % 2 === 0 ? '#FFFFFF' : '#FF8FAB'} />
                  <circle cx="0" cy="6" r="5" fill={i % 2 === 0 ? '#FFFFFF' : '#FF8FAB'} />
                  <circle cx="-6" cy="0" r="5" fill={i % 2 === 0 ? '#FFFFFF' : '#FF8FAB'} />
                  <circle cx="0" cy="0" r="4" fill="#FBBF24" />
                </g>
              ))}
            </g>
          )}

          {accessory === 'acc_wizard' && (
            <g transform="translate(120, 56)">
              <ellipse cx="0" cy="4" rx="44" ry="12" fill="#4338CA" />
              <path d="M-28 4 L0 -54 L28 4 Z" fill="#6366F1" />
              <path d="M-22 2 Q0 10 22 2" fill="none" stroke="#FBBF24" strokeWidth="5" />
              <path d="M-4 -26 L-1 -20 L5 -19 L0 -15 L1 -9 L-4 -12 L-9 -9 L-8 -15 L-13 -19 L-7 -20 Z" fill="#FFE066" />
            </g>
          )}

          {accessory === 'acc_crown' && (
            <g transform="translate(120, 54)">
              <path
                d="M-28 6 L-32 -22 L-12 -6 L0 -28 L12 -6 L32 -22 L28 6 Z"
                fill={`url(#${uid}-gold)`}
                stroke="#B45309"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <circle cx="0" cy="-6" r="4.5" fill="#F43F5E" />
              <circle cx="-18" cy="-2" r="3" fill="#38BDF8" />
              <circle cx="18" cy="-2" r="3" fill="#38BDF8" />
            </g>
          )}

          {/* Dirty mud smudges when cleanliness is low */}
          {dirtyLevel > 0.35 && (
            <g fill="#7C5C47" opacity={Math.min(0.65, dirtyLevel * 0.7)}>
              <ellipse cx="86" cy="144" rx="8" ry="5" transform="rotate(-12 86 144)" />
              <ellipse cx="148" cy="178" rx="9" ry="5.5" transform="rotate(14 148 178)" />
              {dirtyLevel > 0.6 && (
                <ellipse cx="146" cy="76" rx="7" ry="4" transform="rotate(-10 146 76)" />
              )}
            </g>
          )}
        </svg>
      </div>

      {/* Sleep Zzz particles */}
      {isSleeping && (
        <div aria-hidden="true" className="pointer-events-none absolute right-[8%] top-[8%]">
          <span
            className="font-display font-bold text-2xl text-white drop-shadow-[0_2px_4px_rgba(45,42,92,0.55)] anim-zzz block"
            style={{ animationDelay: '0s' }}
          >
            Z
          </span>
          <span
            className="font-display font-bold text-lg text-[#FFE8A3] drop-shadow-[0_2px_4px_rgba(45,42,92,0.55)] anim-zzz block -mt-4"
            style={{ animationDelay: '0.8s' }}
          >
            z
          </span>
          <span
            className="font-display font-bold text-sm text-[#C4F1F9] drop-shadow-[0_2px_4px_rgba(45,42,92,0.55)] anim-zzz block -mt-3"
            style={{ animationDelay: '1.6s' }}
          >
            z
          </span>
        </div>
      )}
    </div>
  );
};

import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import leftFigureImg from '../assets/illustrations/landing-hero-left.webp';
import rightFigureImg from '../assets/illustrations/landing-hero-right.webp';
import { EASE_OUT_EXPO } from './motionConstants';

interface GroundedStorySceneProps {
  reducedMotion: boolean;
}

const BACK_CARD_PATH =
  'M270 50 L444 26 Q460 24 462 40 L488 308 Q490 324 474 326 L300 350 Q284 352 282 336 L256 68 Q254 52 270 50 Z';
const MID_CARD_PATH =
  'M318 68 L496 68 Q512 68 512 84 L512 364 Q512 380 496 380 L318 380 Q302 380 302 364 L302 84 Q302 68 318 68 Z';
const FRONT_CARD_PATH =
  'M374 106 L546 124 Q562 126 560 142 L532 406 Q530 422 514 420 L342 402 Q326 400 328 384 L356 120 Q358 104 374 106 Z';

export const GroundedStoryScene: React.FC<GroundedStorySceneProps> = ({ reducedMotion }) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.3 });
  const active = inView || reducedMotion;
  const ambientOn = inView && !reducedMotion;

  return (
    <div ref={wrapRef} className="lp-story-svg-wrap">
      <svg
        viewBox="0 0 780 558"
        className="lp-story-svg"
        role="img"
        aria-label="Two characters inspecting an animated stack of verified document cards with a scanning highlight bar"
      >
        {/* Subtle ground shadow beneath center document stack */}
        <motion.ellipse
          cx="412"
          cy="508"
          rx="126"
          ry="13"
          fill="var(--surface-2)"
          initial={reducedMotion ? { opacity: 0.9 } : { opacity: 0, scaleX: 0.8 }}
          animate={
            ambientOn
              ? { opacity: [0.85, 1, 0.85], scaleX: [0.96, 1.04, 0.96] }
              : active
                ? { opacity: 0.95, scaleX: 1 }
                : { opacity: 0, scaleX: 0.8 }
          }
          transition={
            ambientOn
              ? { duration: 6.8, ease: 'easeInOut', repeat: Infinity }
              : { duration: 0.65, ease: EASE_OUT_EXPO }
          }
          style={{ transformOrigin: '412px 508px' }}
        />

        {/* Subtle animated dashed verification path connecting the floating card stack */}
        <path
          d="M276 190 C 266 286, 290 426, 392 436 C 504 446, 560 368, 562 248"
          fill="none"
          stroke="var(--line-strong)"
          strokeWidth="1.8"
          strokeDasharray="6 6"
          strokeLinecap="round"
          className={ambientOn ? 'lp-art-dash-flow' : undefined}
        />

        {/* 1. Back document card (scroll-drawn outer stroke + independent gentle float) */}
        <motion.g
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={
            ambientOn
              ? { opacity: 1, y: [-3.5, 3, -3.5] }
              : active
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 10 }
          }
          transition={
            ambientOn
              ? {
                  opacity: { duration: 0.55, delay: 0.04, ease: EASE_OUT_EXPO },
                  y: { duration: 5.4, ease: 'easeInOut', repeat: Infinity },
                }
              : { duration: 0.55, delay: 0.04, ease: EASE_OUT_EXPO }
          }
        >
          <path d={BACK_CARD_PATH} fill="#FFFFFF" />
          <motion.path
            d={BACK_CARD_PATH}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={active ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ duration: 0.72, delay: 0.04, ease: EASE_OUT_EXPO }}
          />
          <rect
            x="278"
            y="72"
            width="92"
            height="16"
            rx="4"
            transform="rotate(-7.5 278 72)"
            fill="var(--surface-2)"
            stroke="var(--ink)"
            strokeWidth="1.7"
          />
          <rect
            x="284"
            y="108"
            width="52"
            height="92"
            rx="5"
            transform="rotate(-7.5 284 108)"
            fill="var(--surface-muted)"
            stroke="var(--ink)"
            strokeWidth="1.6"
          />
        </motion.g>

        {/* 2. Middle document card (offset-phase float) */}
        <motion.g
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={
            ambientOn
              ? { opacity: 1, y: [3, -3.5, 3] }
              : active
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 12 }
          }
          transition={
            ambientOn
              ? {
                  opacity: { duration: 0.55, delay: 0.12, ease: EASE_OUT_EXPO },
                  y: { duration: 6.2, delay: 0.5, ease: 'easeInOut', repeat: Infinity },
                }
              : { duration: 0.55, delay: 0.12, ease: EASE_OUT_EXPO }
          }
        >
          <path d={MID_CARD_PATH} fill="#FFFFFF" />
          <motion.path
            d={MID_CARD_PATH}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={active ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ duration: 0.74, delay: 0.12, ease: EASE_OUT_EXPO }}
          />
          <rect x="324" y="96" width="112" height="22" rx="5" fill="var(--surface-2)" stroke="var(--ink)" strokeWidth="1.8" />
          <rect x="448" y="96" width="42" height="22" rx="5" fill="var(--surface-2)" stroke="var(--ink)" strokeWidth="1.8" />
          <rect x="324" y="136" width="52" height="62" rx="6" fill="var(--surface-muted)" stroke="var(--ink)" strokeWidth="1.8" />
          <rect x="324" y="214" width="52" height="64" rx="6" fill="var(--surface-muted)" stroke="var(--ink)" strokeWidth="1.8" />
          <rect x="324" y="294" width="52" height="58" rx="6" fill="var(--surface-muted)" stroke="var(--ink)" strokeWidth="1.8" />
        </motion.g>

        {/* 3. Front tilted document card (offset float + live scanning lime highlight bar) */}
        <motion.g
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={
            ambientOn
              ? { opacity: 1, y: [-3, 3.5, -3] }
              : active
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 16 }
          }
          transition={
            ambientOn
              ? {
                  opacity: { duration: 0.6, delay: 0.2, ease: EASE_OUT_EXPO },
                  y: { duration: 6.8, delay: 0.9, ease: 'easeInOut', repeat: Infinity },
                }
              : { duration: 0.6, delay: 0.2, ease: EASE_OUT_EXPO }
          }
        >
          <path d={FRONT_CARD_PATH} fill="#FFFFFF" />
          <motion.path
            d={FRONT_CARD_PATH}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={active ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ duration: 0.78, delay: 0.2, ease: EASE_OUT_EXPO }}
          />

          {/* Local tilted coordinate frame for crisp card text lines & sliding highlight */}
          <g transform="translate(375 130) rotate(6)">
            <motion.g
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={active ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.45, delay: 0.5, ease: EASE_OUT_EXPO }}
            >
              <rect x="8" y="4" width="96" height="14" rx="4" fill="var(--surface-2)" stroke="var(--ink)" strokeWidth="1.9" />

              {/* Animated lime span highlight sliding down across verified text lines */}
              <motion.rect
                x="4"
                y="128"
                width="156"
                height="42"
                rx="7"
                fill="var(--accent-lime)"
                stroke="var(--ink)"
                strokeWidth="2.1"
                initial={{ y: 0 }}
                animate={
                  ambientOn
                    ? {
                        y: [-86, -86, -42, -42, 0, 0, 62, 62, -86],
                      }
                    : { y: 0 }
                }
                transition={
                  ambientOn
                    ? {
                        duration: 7.4,
                        ease: EASE_OUT_EXPO,
                        repeat: Infinity,
                        times: [0, 0.16, 0.26, 0.44, 0.54, 0.74, 0.84, 0.94, 1],
                      }
                    : undefined
                }
              />

              <rect x="12" y="48" width="76" height="8" rx="4" fill="var(--ink)" />
              <rect x="12" y="68" width="140" height="4.5" rx="2.2" fill="var(--ink)" opacity="0.88" />
              <rect x="12" y="84" width="136" height="4.5" rx="2.2" fill="var(--ink)" opacity="0.88" />
              <rect x="12" y="100" width="128" height="4.5" rx="2.2" fill="var(--ink)" opacity="0.88" />
              <rect x="12" y="116" width="96" height="4.5" rx="2.2" fill="var(--ink)" opacity="0.88" />

              <rect x="12" y="139" width="132" height="4.5" rx="2.2" fill="var(--ink)" opacity="0.88" />
              <rect x="12" y="154" width="112" height="4.5" rx="2.2" fill="var(--ink)" opacity="0.88" />

              <rect x="12" y="192" width="74" height="7" rx="3.5" fill="var(--ink)" />
              <rect x="12" y="210" width="138" height="4.5" rx="2.2" fill="var(--ink)" opacity="0.88" />
              <rect x="12" y="226" width="116" height="4.5" rx="2.2" fill="var(--ink)" opacity="0.88" />
              <rect x="12" y="242" width="84" height="4.5" rx="2.2" fill="var(--ink)" opacity="0.88" />
            </motion.g>
          </g>
        </motion.g>

        {/* 4. Twinkling four-point lime sparkle (top-left of stack) */}
        <motion.g
          style={{ transformOrigin: '234px 118px' }}
          initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
          animate={
            ambientOn
              ? {
                  opacity: [0.9, 1, 0.85, 1, 0.9],
                  scale: [0.88, 1.12, 0.92, 1.08, 0.88],
                  rotate: [0, 90, 180],
                }
              : active
                ? { opacity: 1, scale: 1, rotate: 0 }
                : { opacity: 0, scale: 0.6 }
          }
          transition={
            ambientOn
              ? { duration: 6.4, ease: 'easeInOut', repeat: Infinity }
              : { duration: 0.5, delay: 0.35, ease: EASE_OUT_EXPO }
          }
        >
          <path
            d="M234 98 L239.5 112.5 L254 118 L239.5 123.5 L234 138 L228.5 123.5 L214 118 L228.5 112.5 Z"
            fill="var(--accent-lime)"
            stroke="var(--ink)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </motion.g>

        {/* 5. Secondary smaller four-point lime sparkle (bottom-right of stack, offset phase) */}
        <motion.g
          style={{ transformOrigin: '554px 362px' }}
          initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
          animate={
            ambientOn
              ? {
                  opacity: [0.75, 1, 0.75],
                  scale: [0.8, 1.15, 0.8],
                  rotate: [0, -90, -180],
                }
              : active
                ? { opacity: 1, scale: 1, rotate: 0 }
                : { opacity: 0, scale: 0.5 }
          }
          transition={
            ambientOn
              ? { duration: 5.2, delay: 1.1, ease: 'easeInOut', repeat: Infinity }
              : { duration: 0.5, delay: 0.45, ease: EASE_OUT_EXPO }
          }
        >
          <path
            d="M554 348 L558 358 L568 362 L558 366 L554 376 L550 366 L540 362 L550 358 Z"
            fill="var(--accent-lime)"
            stroke="var(--ink)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </motion.g>

        {/* 6. Left human figure — 100% STATIC (no idle bob, sway, or blinking) */}
        <motion.g
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={active ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
        >
          <image href={leftFigureImg} x="0" y="0" width="780" height="558" />
        </motion.g>

        {/* 7. Right human figure — 100% STATIC (no idle bob, sway, or blinking) */}
        <motion.g
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={active ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT_EXPO }}
        >
          <image href={rightFigureImg} x="0" y="0" width="780" height="558" />
        </motion.g>
      </svg>
    </div>
  );
};

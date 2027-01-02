import React from 'react';
import queryEmptyBase from '../assets/illustrations/query-empty-base.webp';
import abstainBase from '../assets/illustrations/abstain-base.webp';
import aclDeniedImg from '../assets/illustrations/acl-denied.webp';
import landingSecurityImg from '../assets/illustrations/landing-security.webp';
import evidenceGateBase from '../assets/illustrations/evidence-gate-base.webp';

export type AnimatedArtName =
  | 'query-empty'
  | 'abstain'
  | 'acl-denied'
  | 'landing-security'
  | 'evidence-gate';

interface AnimatedLandingArtProps {
  name: AnimatedArtName;
  reducedMotion: boolean;
  maxWidth?: number;
  decorative?: boolean;
  alt?: string;
  className?: string;
}

/**
 * Landing-page editorial illustrations with 100% STATIC human figures
 * and subtle looping motion on the surrounding props (speech bubble,
 * coffee steam, lens scan, floating page, RFID waves, shield rings,
 * pivoting barrier arm, and checklist pings).
 */
export const AnimatedLandingArt: React.FC<AnimatedLandingArtProps> = ({
  name,
  reducedMotion,
  maxWidth = 240,
  decorative = false,
  alt = '',
  className = '',
}) => {
  const anim = !reducedMotion;
  const a11yProps = decorative
    ? ({ 'aria-hidden': true } as const)
    : ({ role: 'img', 'aria-label': alt } as const);

  const wrapStyle: React.CSSProperties = { width: '100%', maxWidth };

  if (name === 'query-empty') {
    return (
      <div className={`lp-anim-art ${className}`.trim()} style={wrapStyle}>
        <svg viewBox="0 0 667 641" className="lp-anim-art-svg" {...a11yProps}>
          <defs>
            <clipPath id="lp-qe-lens-clip">
              <ellipse cx="381" cy="278" rx="34" ry="44" transform="rotate(34 381 278)" />
            </clipPath>
          </defs>

          {/* Static human figure, desk, mug & open book */}
          <image href={queryEmptyBase} x="0" y="0" width="667" height="641" />

          {/* Diagonal lime glint sweeping softly across the magnifying glass lens */}
          {anim && (
            <g clipPath="url(#lp-qe-lens-clip)" aria-hidden="true">
              <rect
                x="325"
                y="218"
                width="24"
                height="130"
                fill="var(--accent-lime)"
                opacity="0.34"
                className="lp-art-lens-glint"
              />
            </g>
          )}

          {/* Rising coffee steam wisps above the mug rim */}
          <g className="lp-art-steam-group" aria-hidden="true">
            <path
              d="M214 446 C 209 434, 219 426, 214 414"
              fill="none"
              stroke="var(--text-muted)"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity={anim ? 0.55 : 0.35}
              className={anim ? 'lp-art-steam-a' : undefined}
            />
            <path
              d="M229 448 C 234 436, 224 426, 230 412"
              fill="none"
              stroke="var(--text-muted)"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity={anim ? 0.5 : 0.3}
              className={anim ? 'lp-art-steam-b' : undefined}
            />
          </g>

          {/* Animated floating '?' speech bubble matching original ink weight */}
          <g className={anim ? 'lp-art-float-bubble' : undefined} aria-hidden="true">
            <path
              d="M446 13 C 474 13, 495 32, 495 57 C 495 81, 474 99, 446 99 C 436 99, 427 97, 420 92 L401 103 L408 82 C 401 75, 398 66, 398 57 C 398 32, 419 13, 446 13 Z"
              fill="#FFFFFF"
              stroke="var(--ink)"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path
              d="M437 46 C 437 38, 442 33, 449 33 C 456 33, 461 38, 461 45 C 461 52, 452 55, 449 62 L449 66"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <circle cx="449" cy="77" r="3.1" fill="var(--ink)" />
          </g>
        </svg>
      </div>
    );
  }

  if (name === 'abstain') {
    return (
      <div className={`lp-anim-art ${className}`.trim()} style={wrapStyle}>
        <svg viewBox="0 0 509 707" className="lp-anim-art-svg" {...a11yProps}>
          {/* Static shrugging person and open lime folder */}
          <image href={abstainBase} x="0" y="0" width="509" height="707" />

          {/* Animated floating dashed missing page above the open folder */}
          <g className={anim ? 'lp-art-float-page' : undefined} aria-hidden="true">
            <rect
              x="382"
              y="442"
              width="66"
              height="80"
              rx="6"
              transform="rotate(14 415 482)"
              fill="#FFFFFF"
              fillOpacity="0.88"
              stroke="var(--ink)"
              strokeWidth="2.8"
              strokeDasharray="8 6"
              className={anim ? 'lp-art-dash-flow' : undefined}
            />
          </g>

          {/* Subtle lime sparkle pulsing near the open folder tab */}
          <g transform="translate(342 526)" aria-hidden="true">
            <g className={anim ? 'lp-art-sparkle-slow' : undefined}>
              <path
                d="M0 -11 L3.2 -3.2 L11 0 L3.2 3.2 L0 11 L-3.2 3.2 L-11 0 L-3.2 -3.2 Z"
                fill="var(--accent-lime)"
                stroke="var(--ink)"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </g>
          </g>
        </svg>
      </div>
    );
  }

  if (name === 'acl-denied') {
    return (
      <div className={`lp-anim-art ${className}`.trim()} style={wrapStyle}>
        <svg viewBox="0 0 614 724" className="lp-anim-art-svg" {...a11yProps}>
          {/* Static person holding key card + locked door */}
          <image href={aclDeniedImg} x="0" y="0" width="614" height="724" />

          {/* Animated RFID signal arcs travelling from held key card toward door lock */}
          <g aria-hidden="true">
            <path
              d="M312 146 C 328 156, 328 182, 312 192"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity={anim ? 0.65 : 0.45}
              className={anim ? 'lp-art-signal-1' : undefined}
            />
            <path
              d="M326 138 C 349 154, 349 186, 326 202"
              fill="none"
              stroke="var(--accent-lime)"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity={anim ? 0.85 : 0.5}
              className={anim ? 'lp-art-signal-2' : undefined}
            />
            <path
              d="M342 130 C 370 150, 370 190, 342 210"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="4 4"
              opacity={anim ? 0.55 : 0.35}
              className={anim ? 'lp-art-signal-3' : undefined}
            />
          </g>

          {/* Expanding padlock verification ring on the door */}
          <g aria-hidden="true">
            <circle
              cx="454"
              cy="198"
              r="34"
              fill="none"
              stroke="var(--accent-lime)"
              strokeWidth="3"
              opacity={anim ? 0.8 : 0.3}
              className={anim ? 'lp-art-lock-ring' : undefined}
            />
            <circle
              cx="454"
              cy="198"
              r="42"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="1.6"
              strokeDasharray="5 5"
              opacity="0.35"
              className={anim ? 'lp-art-spin-slow' : undefined}
            />
          </g>
        </svg>
      </div>
    );
  }

  if (name === 'landing-security') {
    return (
      <div className={`lp-anim-art ${className}`.trim()} style={wrapStyle}>
        <svg viewBox="0 0 370 745" className="lp-anim-art-svg" {...a11yProps}>
          {/* Expanding lime verification rings behind the held check-shield */}
          <g aria-hidden="true">
            <circle
              cx="68"
              cy="134"
              r="58"
              fill="none"
              stroke="var(--accent-lime)"
              strokeWidth="3.2"
              opacity={anim ? 0.75 : 0.3}
              className={anim ? 'lp-art-shield-ring-a' : undefined}
            />
            <circle
              cx="68"
              cy="134"
              r="58"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="1.6"
              strokeDasharray="6 6"
              opacity={anim ? 0.4 : 0.25}
              className={anim ? 'lp-art-shield-ring-b' : undefined}
            />
          </g>

          {/* Static person holding shield and key card */}
          <image href={landingSecurityImg} x="0" y="0" width="370" height="745" />

          {/* Twinkling four-point lime sparkle near top-left of shield */}
          <g transform="translate(118 68)" aria-hidden="true">
            <g className={anim ? 'lp-art-sparkle-slow' : undefined}>
              <path
                d="M0 -11 L3 -3 L11 0 L3 3 L0 11 L-3 3 L-11 0 L-3 -3 Z"
                fill="var(--accent-lime)"
                stroke="var(--ink)"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </g>
          </g>

          {/* Subtle verification dot pulsing beside the key-card chip */}
          <circle
            cx="225"
            cy="226"
            r="6"
            fill="var(--accent-lime)"
            stroke="var(--ink)"
            strokeWidth="1.6"
            opacity={anim ? 0.9 : 0.6}
            className={anim ? 'lp-art-chip-ping' : undefined}
            aria-hidden="true"
          />
        </svg>
      </div>
    );
  }

  // evidence-gate: static person + clipboard + post; pivoting striped barrier arm + checklist pings
  return (
    <div className={`lp-anim-art ${className}`.trim()} style={wrapStyle}>
      <svg viewBox="0 0 498 713" className="lp-anim-art-svg" {...a11yProps}>
        {/* Static person, clipboard, stamp & vertical gate post */}
        <image href={evidenceGateBase} x="0" y="0" width="498" height="713" />

        {/* Subtle sequential lime verification dots on the 3 checklist boxes */}
        {anim && (
          <g aria-hidden="true">
            <circle cx="242" cy="245" r="7" fill="var(--accent-lime)" className="lp-art-chk-1" />
            <circle cx="228" cy="264" r="7" fill="var(--accent-lime)" className="lp-art-chk-2" />
            <circle cx="214" cy="283" r="7" fill="var(--accent-lime)" className="lp-art-chk-3" />
          </g>
        )}

        {/* Animated striped barrier arm pivoted cleanly at hub (264, 444) */}
        <g aria-hidden="true">
          <g
            className={anim ? 'lp-art-gate-arm' : undefined}
            style={{ transformOrigin: '264px 444px' }}
          >
            <g transform="translate(264 444) rotate(-25)">
              <rect
                x="-8"
                y="-11"
                width="244"
                height="22"
                rx="6"
                fill="#FFFFFF"
                stroke="var(--ink)"
                strokeWidth="3.2"
              />
              {/* Crisp angled lime stripes */}
              <polygon points="34,-9 56,-9 46,9 24,9" fill="var(--accent-lime)" />
              <polygon points="88,-9 110,-9 100,9 78,9" fill="var(--accent-lime)" />
              <polygon points="142,-9 164,-9 154,9 132,9" fill="var(--accent-lime)" />
              <polygon points="196,-9 218,-9 208,9 186,9" fill="var(--accent-lime)" />
              {/* Re-stroke outline crisply over stripes */}
              <rect
                x="-8"
                y="-11"
                width="244"
                height="22"
                rx="6"
                fill="none"
                stroke="var(--ink)"
                strokeWidth="3.2"
              />
              {/* End-cap highlight */}
              <line x1="224" y1="-9" x2="224" y2="9" stroke="var(--ink)" strokeWidth="2.4" />
            </g>
          </g>
          {/* Pivot hub cap sitting cleanly above the arm joint */}
          <circle cx="264" cy="444" r="14" fill="#FFFFFF" stroke="var(--ink)" strokeWidth="3.2" />
          <circle cx="264" cy="444" r="5" fill="var(--accent-lime)" stroke="var(--ink)" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
};

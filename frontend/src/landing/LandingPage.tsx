import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useScroll,
  useSpring,
} from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Database,
  FileSearch,
  FolderUp,
  Layers,
  Lock,
  Menu,
  Scale,
  ScrollText,
  Search,
  ShieldAlert,
  ShieldCheck,
  Timer,
  X,
} from 'lucide-react';
import './landing.css';
import { COMPONENT_OWNERS } from '../config/owners';
import { INITIAL_CORPUS } from '../data/mockCorpus';
import { OwnerPortrait } from '../components/Illustration';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { AnimatedLandingArt } from './AnimatedLandingArt';
import {
  AnimatedSwash,
  ScrollProgressBar,
  SpotlightCard,
} from './LandingMotionPrimitives';
import { EASE_OUT_EXPO, VIEWPORT_ONCE } from './motionConstants';
import { GroundedStoryScene } from './GroundedStoryScene';
import { ArchitectureFlow } from './ArchitectureFlow';
import {
  CLOSING_COPY,
  FACTS_STRIP,
  FAIL_CLOSED_CHECKS,
  FAQ_ITEMS,
  FEATURES,
  FOOTER_CREDIT,
  GROUNDED_DEMO_COPY,
  HERO_COPY,
  HOW_IT_WORKS_STEPS,
  NAV_LINKS,
  USE_CASES,
} from './content';

const LazyPipelineScene3D = lazy(() =>
  import('../components/PipelineScene3D').then((m) => ({ default: m.PipelineScene3D }))
);

interface LandingPageProps {
  onNavigateApp?: (path: string) => void;
}

const STATIC_IDENTITY = {
  user_id: 'preview',
  tenant_id: 'acme',
  principals: ['group:staff', 'group:hr'],
  acl_version: 1,
  request_id: 'landing-preview',
  trace_id: 'landing-trace',
};

const STEP_ICONS = [FolderUp, Database, Search, FileSearch, ShieldCheck];
const FEATURE_ICONS = [Lock, FileSearch, ShieldAlert, Scale, Timer, ScrollText];
const STRIP_ICONS = [FolderUp, Database, Search, FileSearch, ShieldCheck];
const WAVE_HEIGHTS = [14, 24, 18, 34, 26, 40, 22, 36, 30, 18, 28, 16, 22, 12];

const FLOAT_SPECS = [
  { y: [-4, 4, -4], duration: 5.4, delay: 0 },
  { y: [4, -4, 4], duration: 6.2, delay: 0.7 },
  { y: [-3.5, 4, -3.5], duration: 5.8, delay: 1.3 },
  { y: [3.5, -4, 3.5], duration: 6.8, delay: 1.9 },
];

const CountUpNumeral: React.FC<{ value: number; active: boolean; reducedMotion: boolean }> = ({
  value,
  active,
  reducedMotion,
}) => {
  const [display, setDisplay] = useState(reducedMotion ? value : 0);

  useEffect(() => {
    if (reducedMotion || !active) return;
    let raf = 0;
    const duration = 650;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value));
      if (t < 1) raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [active, reducedMotion, value]);

  return <span className="lp-fact-num">{reducedMotion ? value : display}</span>;
};

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateApp }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [statusIdx, setStatusIdx] = useState(0);
  const [citePaired, setCitePaired] = useState(false);
  const [activeUseCase, setActiveUseCase] = useState(0);
  const [navScrolled, setNavScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [show3D, setShow3D] = useState(false);

  const archRef = useRef<HTMLDivElement | null>(null);
  const stepsWrapRef = useRef<HTMLDivElement | null>(null);
  const gateRef = useRef<HTMLDivElement | null>(null);
  const factsRef = useRef<HTMLElement | null>(null);
  const [factsVisible, setFactsVisible] = useState(false);

  const gateInView = useInView(gateRef, { once: true, amount: 0.3 });

  useEffect(() => {
    const node = factsRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setFactsVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setFactsVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const { scrollYProgress: stepsProgressRaw } = useScroll({
    target: stepsWrapRef,
    offset: ['start 82%', 'end 52%'],
  });
  const stepsProgress = useSpring(stepsProgressRaw, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const delayMs = statusIdx === 3 ? 3600 : 1400;
    const id = window.setTimeout(() => {
      setStatusIdx((i) => (i + 1) % HERO_COPY.consoleStatuses.length);
    }, delayMs);
    return () => window.clearTimeout(id);
  }, [reducedMotion, statusIdx]);

  // Lazy-load 3D scene ONLY when scrolled into view, width > 1024, and reduced motion off
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || window.innerWidth <= 1024) return;
    const node = archRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShow3D(true);
          io.disconnect();
        }
      },
      { rootMargin: '120px' }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [reducedMotion]);

  // Sticky nav scrolled shadow (> 8px) + active section highlight via IntersectionObserver
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => setNavScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    const ids = NAV_LINKS.map((l) => l.href.replace('#', ''));
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: '-28% 0px -56% 0px', threshold: [0.05, 0.25, 0.5] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Plain IntersectionObserver fade-and-rise reveal for marked blocks
  useEffect(() => {
    if (typeof document === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    const targets = Array.from(document.querySelectorAll('.lp-reveal'));
    if (!targets.length) return;
    if (reducedMotion) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [reducedMotion]);

  const handleOpenApp = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onNavigateApp && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onNavigateApp('/app');
    }
  };

  const handleUseCaseKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const count = USE_CASES.length;
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + count) % count;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = count - 1;
    if (next !== null) {
      e.preventDefault();
      setActiveUseCase(next);
      tabRefs.current[next]?.focus();
    }
  };

  const activeStage = reducedMotion ? 3 : statusIdx;
  const currentUseCase = USE_CASES[activeUseCase];

  return (
    <MotionConfig reducedMotion="user">
      <div className="lp-root">
        <a href="#lp-main" className="lp-skip-link">
          Skip to main content
        </a>
        {/* FULL-BLEED STICKY NAVBAR WITH THIN LIME SCROLL PROGRESS BAR */}
        <div className={`lp-header-bar ${navScrolled ? 'is-scrolled' : ''}`}>
          <ScrollProgressBar />
          <header className="lp-nav">
            <a href="/" className="lp-brand">
              <span className="lp-brand-mark" aria-hidden="true">
                <Layers size={18} strokeWidth={1.75} />
              </span>
              <span>Grounded RAG</span>
            </a>

            <nav className="lp-nav-links" aria-label="Landing page sections">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.href;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    className={`lp-nav-link ${isActive ? 'is-active' : ''}`}
                    aria-current={isActive ? 'location' : undefined}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            <div className="lp-nav-actions">
              <a href="#architecture" className="btn-outline btn-sm">
                Architecture
              </a>
              <a href="/app" className="btn-lime btn-sm" onClick={handleOpenApp}>
                {HERO_COPY.primaryCta}
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>

            <button
              type="button"
              className="lp-mobile-toggle"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </header>

          <AnimatePresence initial={false}>
            {menuOpen && (
              <motion.div
                className="lp-mobile-drawer is-open"
                role="navigation"
                aria-label="Mobile menu"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                style={{ overflow: 'hidden' }}
              >
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="lp-nav-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </a>
                ))}
                <a href="/app" className="btn-lime btn-sm" style={{ marginTop: 6 }} onClick={handleOpenApp}>
                  {HERO_COPY.primaryCta}
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <main id="lp-main" tabIndex={-1}>
          {/* 1. HERO: Large white rounded card with lime highlighter sweep & floating pipeline */}
          <div className="lp-hero-outer">
            <section className="lp-hero-shell" aria-label="Introduction">
              <div className="lp-hero-grid">
                <div className="lp-hero-copy">
                  <h1 className="lp-h1">
                    <motion.span
                      className="lp-h1-marker"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.04, ease: EASE_OUT_EXPO }}
                    >
                      <motion.span
                        className="lp-h1-marker-bg"
                        aria-hidden="true"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.58, delay: 0.14, ease: EASE_OUT_EXPO }}
                      />
                      <span className="lp-h1-marker-text">{HERO_COPY.headlineAccent}</span>
                    </motion.span>
                    <br />
                    <motion.span
                      className="lp-h1-line"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.46, delay: 0.1, ease: EASE_OUT_EXPO }}
                    >
                      {HERO_COPY.headlineLine2}
                    </motion.span>
                    <br />
                    <motion.span
                      className="lp-h1-line"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.46, delay: 0.16, ease: EASE_OUT_EXPO }}
                    >
                      {HERO_COPY.headlineLine3}
                    </motion.span>
                  </h1>

                  <AnimatedSwash width={120} trigger="mount" delay={0.34} />

                  <motion.p
                    className="lp-hero-body"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, delay: 0.22, ease: EASE_OUT_EXPO }}
                  >
                    {HERO_COPY.body}
                  </motion.p>

                  <motion.div
                    className="lp-hero-ctas"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, delay: 0.28, ease: EASE_OUT_EXPO }}
                  >
                    <a href="/app" className="btn-lime btn-lg lp-cta-press" onClick={handleOpenApp}>
                      {HERO_COPY.primaryCta}
                      <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                    </a>
                    <a href="#architecture" className="btn-outline btn-lg lp-cta-press">
                      {HERO_COPY.secondaryCta}
                    </a>
                  </motion.div>

                  <motion.div
                    className="lp-trust-row"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, delay: 0.34, ease: EASE_OUT_EXPO }}
                  >
                    {HERO_COPY.trustItems.map((item) => (
                      <span key={item} className="lp-trust-item">
                        <span className="lp-trust-dot" aria-hidden="true" />
                        {item}
                      </span>
                    ))}
                  </motion.div>
                </div>

                {/* Floating Pipeline Cluster */}
                <div className="lp-cluster-wrap" aria-label="Sample data preview of an evidence-first answer">
                  <motion.span
                    className="badge badge-sample lp-cluster-sample-label"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3, ease: EASE_OUT_EXPO }}
                  >
                    <span className="badge-dot" aria-hidden="true" />
                    Sample data
                  </motion.span>

                  {/* Thin dashed connector lines + single sequential lime dot travelling TL -> TR -> BL -> BR */}
                  <svg className="lp-cluster-curve" viewBox="0 0 560 460" fill="none" aria-hidden="true">
                    <path
                      id="lp-hero-path-tl"
                      d="M92 98 C 120 142, 146 172, 178 196"
                      className="lp-dash-static"
                    />
                    <path
                      id="lp-hero-path-tr"
                      d="M468 118 C 436 154, 412 178, 382 198"
                      className="lp-dash-static"
                    />
                    <path
                      id="lp-hero-path-bl"
                      d="M94 356 C 126 322, 152 292, 178 268"
                      className="lp-dash-static"
                    />
                    <path
                      id="lp-hero-path-br"
                      d="M466 358 C 434 322, 410 292, 382 268"
                      className="lp-dash-static"
                    />
                    {!reducedMotion && (
                      <>
                        <circle r="4.5" fill="var(--accent-lime)" stroke="var(--ink)" strokeWidth="1.25" opacity="0">
                          <animateMotion dur="8s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.22;1" calcMode="linear">
                            <mpath href="#lp-hero-path-tl" />
                          </animateMotion>
                          <animate attributeName="opacity" dur="8s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.03;0.21;0.24;1" />
                        </circle>
                        <circle r="4.5" fill="var(--accent-lime)" stroke="var(--ink)" strokeWidth="1.25" opacity="0">
                          <animateMotion dur="8s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;0.25;0.47;1" calcMode="linear">
                            <mpath href="#lp-hero-path-tr" />
                          </animateMotion>
                          <animate attributeName="opacity" dur="8s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;0.25;0.28;0.46;0.49;1" />
                        </circle>
                        <circle r="4.5" fill="var(--accent-lime)" stroke="var(--ink)" strokeWidth="1.25" opacity="0">
                          <animateMotion dur="8s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;0.5;0.72;1" calcMode="linear">
                            <mpath href="#lp-hero-path-bl" />
                          </animateMotion>
                          <animate attributeName="opacity" dur="8s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;0.5;0.53;0.71;0.74;1" />
                        </circle>
                        <circle r="4.5" fill="var(--accent-lime)" stroke="var(--ink)" strokeWidth="1.25" opacity="0">
                          <animateMotion dur="8s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;0.75;0.97;1" calcMode="linear">
                            <mpath href="#lp-hero-path-br" />
                          </animateMotion>
                          <animate attributeName="opacity" dur="8s" repeatCount="indefinite" values="0;0;1;1;0" keyTimes="0;0.75;0.78;0.96;1" />
                        </circle>
                      </>
                    )}
                  </svg>

                  {HERO_COPY.cornerTiles.map((tile, idx) => {
                    const posCls = ['lp-tile-tl', 'lp-tile-tr', 'lp-tile-bl', 'lp-tile-br'][idx];
                    const Icon = STEP_ICONS[idx];
                    const spec = FLOAT_SPECS[idx];
                    return (
                      <motion.div
                        key={tile.id}
                        className={`lp-corner-tile ${posCls}`}
                        initial={{ opacity: 0, scale: 0.94, y: 10 }}
                        animate={
                          reducedMotion
                            ? { opacity: 1, scale: 1, y: 0 }
                            : { opacity: 1, scale: 1, y: spec.y }
                        }
                        transition={
                          reducedMotion
                            ? { duration: 0.35 }
                            : {
                                opacity: { duration: 0.48, delay: 0.16 + idx * 0.06, ease: EASE_OUT_EXPO },
                                scale: { duration: 0.48, delay: 0.16 + idx * 0.06, ease: EASE_OUT_EXPO },
                                y: {
                                  duration: spec.duration,
                                  delay: spec.delay,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                },
                              }
                        }
                      >
                        <span className="lp-corner-icon" aria-hidden="true">
                          <Icon size={15} strokeWidth={1.75} />
                        </span>
                        <span className="lp-corner-label">{tile.label}</span>
                      </motion.div>
                    );
                  })}

                  <motion.div
                    className="lp-console-card"
                    initial={{ opacity: 0, y: 20, scale: 0.97 }}
                    animate={
                      reducedMotion
                        ? { opacity: 1, y: 0, scale: 1 }
                        : { opacity: 1, scale: 1, y: [-3, 3, -3] }
                    }
                    transition={
                      reducedMotion
                        ? { duration: 0.45, ease: EASE_OUT_EXPO }
                        : {
                            opacity: { duration: 0.56, delay: 0.12, ease: EASE_OUT_EXPO },
                            scale: { duration: 0.56, delay: 0.12, ease: EASE_OUT_EXPO },
                            y: { duration: 6.4, repeat: Infinity, ease: 'easeInOut' },
                          }
                    }
                  >
                    <span className="lp-det-badge">{HERO_COPY.badgeText}</span>

                    <div className="lp-console-head">
                      <span className="lp-console-title">{HERO_COPY.consoleTitle}</span>
                      <span className="mono lp-stage-indicator" aria-hidden="true">
                        <span className={activeStage === 0 || activeStage === 3 ? 'is-active' : ''}>C</span>
                        <span> → </span>
                        <span className={activeStage === 1 || activeStage === 3 ? 'is-active' : ''}>D</span>
                        <span> → </span>
                        <span className={activeStage === 2 || activeStage === 3 ? 'is-active' : ''}>E</span>
                      </span>
                    </div>

                    <div className="lp-wave-bars" aria-hidden="true">
                      {WAVE_HEIGHTS.map((h, idx) => (
                        <span
                          key={idx}
                          className={`lp-wave-bar ${idx >= 4 && idx <= 8 ? 'is-hot' : ''}`}
                          style={{ height: h, animationDelay: `${idx * 0.08}s` }}
                        />
                      ))}
                    </div>

                    <div className="lp-console-status" role="status" aria-live="polite">
                      <span className="lp-status-pulse" aria-hidden="true" />
                      <span>{reducedMotion ? 'Verified' : HERO_COPY.consoleStatuses[statusIdx]}</span>
                    </div>

                    <div className="lp-answer-float">
                      <AnimatePresence mode="wait" initial={false}>
                        {activeStage === 3 ? (
                          <motion.div
                            key="verified-answer"
                            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                            transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
                          >
                            <div className="lp-float-chips">
                              <span className="badge badge-slate">{HERO_COPY.answerChipDoc}</span>
                              <span className="badge badge-lime lp-verified-badge">
                                <span className="badge-dot" aria-hidden="true" />
                                {HERO_COPY.answerChipStatus}
                              </span>
                            </div>
                            <p className="lp-float-main">{HERO_COPY.answerMainText}</p>
                            <div className="lp-float-faded">
                              <span>{HERO_COPY.answerFadedText}</span>
                              <span className="badge badge-amber">
                                <span className="badge-dot" aria-hidden="true" />
                                {HERO_COPY.answerFadedChip}
                              </span>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="checking-answer"
                            className="lp-answer-pending"
                            initial={reducedMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={reducedMotion ? undefined : { opacity: 0 }}
                            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                          >
                            <div className="lp-float-chips">
                              <span className="badge badge-slate">{HERO_COPY.answerChipDoc}</span>
                              <span className="badge badge-slate">
                                <span className="badge-dot" aria-hidden="true" />
                                {HERO_COPY.consoleStatuses[activeStage]}
                              </span>
                            </div>
                            <div className="lp-pending-lines" aria-hidden="true">
                              <span className="lp-pending-line" style={{ width: '92%' }} />
                              <span className="lp-pending-line" style={{ width: '78%' }} />
                              <span className="lp-pending-line" style={{ width: '60%' }} />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Bottom five-components strip inside hero card */}
              <div className="lp-strip">
                <div className="lp-strip-head">
                  <span>{HERO_COPY.stripLine}</span>
                  <a href="#architecture" className="lp-strip-link">
                    {HERO_COPY.stripLink}
                    <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                  </a>
                </div>
                <div className="lp-strip-items">
                  {HERO_COPY.stripItems.map((item, idx) => {
                    const Icon = STRIP_ICONS[idx];
                    return (
                      <motion.span
                        key={item.id}
                        className="lp-strip-item"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.42, delay: 0.32 + idx * 0.05, ease: EASE_OUT_EXPO }}
                      >
                        <span className="lp-strip-icon" aria-hidden="true">
                          <Icon size={15} strokeWidth={1.75} />
                        </span>
                        <span>{item.label}</span>
                      </motion.span>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          {/* 5. FACTS STRIP — PRODUCT-VISIBLE COUNTS WITH COUNT-UP */}
          <div className="lp-band">
            <section ref={factsRef} className="lp-facts-outer lp-reveal" aria-label="System facts">
              <div className="lp-facts-grid">
                {FACTS_STRIP.map((fact) => (
                  <div key={fact.label} className="lp-fact-card">
                    <CountUpNumeral
                      value={fact.value}
                      active={factsVisible}
                      reducedMotion={reducedMotion}
                    />
                    <div className="lp-fact-label">{fact.label}</div>
                    <div className="mono lp-fact-detail">{fact.detail}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* 2. GROUNDED BY DESIGN — SIDE-BY-SIDE INTERACTIVE CITATION DEMO */}
          <div className="lp-band">
            <section className="lp-section">
              <div className="lp-cite-header">
                <motion.div
                  className="lp-cite-head-copy"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
                >
                  <div className="lp-eyebrow">{GROUNDED_DEMO_COPY.eyebrow}</div>
                  <h2 className="lp-h2">{GROUNDED_DEMO_COPY.title}</h2>
                  <AnimatedSwash width={96} trigger="inView" />
                  <p className="lp-lead">{GROUNDED_DEMO_COPY.lead}</p>
                </motion.div>
                <div className="lp-cite-head-art">
                  <GroundedStoryScene reducedMotion={reducedMotion} />
                </div>
              </div>

              <div className="lp-cite-demo-grid lp-reveal">
                <div className={`lp-cite-card ${citePaired ? 'is-paired' : ''}`}>
                  <div className="lp-cite-card-head">
                    <span className="mono lp-cite-card-label">{GROUNDED_DEMO_COPY.answerLabel}</span>
                    <span className="badge badge-sample">
                      <span className="badge-dot" aria-hidden="true" />
                      Sample data
                    </span>
                  </div>
                  <p className="lp-cite-body">
                    {GROUNDED_DEMO_COPY.answerPrefix}
                    <span
                      role="button"
                      tabIndex={0}
                      className={`lp-cite-mark ${citePaired ? 'is-paired' : ''}`}
                      onMouseEnter={() => setCitePaired(true)}
                      onMouseLeave={() => setCitePaired(false)}
                      onFocus={() => setCitePaired(true)}
                      onBlur={() => setCitePaired(false)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setCitePaired((v) => !v);
                        }
                      }}
                      aria-describedby="lp-cite-status"
                    >
                      {GROUNDED_DEMO_COPY.answerHighlight}
                    </span>
                    {GROUNDED_DEMO_COPY.answerSuffix}
                  </p>
                  <div id="lp-cite-status" className={`lp-cite-status ${citePaired ? 'is-paired' : ''}`}>
                    <span className="lp-cite-status-dot" aria-hidden="true" />
                    <span>{citePaired ? GROUNDED_DEMO_COPY.pairedLabel : GROUNDED_DEMO_COPY.pairHint}</span>
                  </div>
                </div>

                <div className={`lp-cite-card ${citePaired ? 'is-paired' : ''}`}>
                  <div className="lp-cite-card-head">
                    <span className="mono lp-cite-card-label">{GROUNDED_DEMO_COPY.sourceLabel}</span>
                    <div className="lp-cite-chips">
                      {GROUNDED_DEMO_COPY.sourceChips.map((chip, idx) => (
                        <span
                          key={chip}
                          className={`badge ${idx === 2 ? 'badge-emerald' : 'badge-slate'}`}
                        >
                          {idx === 2 && <Check size={10} strokeWidth={2.6} aria-hidden="true" />}
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="lp-cite-body lp-cite-source-text">
                    {GROUNDED_DEMO_COPY.sourcePrefix}
                    <span
                      role="button"
                      tabIndex={0}
                      className={`lp-cite-mark ${citePaired ? 'is-paired' : ''}`}
                      onMouseEnter={() => setCitePaired(true)}
                      onMouseLeave={() => setCitePaired(false)}
                      onFocus={() => setCitePaired(true)}
                      onBlur={() => setCitePaired(false)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setCitePaired((v) => !v);
                        }
                      }}
                      aria-describedby="lp-cite-status"
                    >
                      {GROUNDED_DEMO_COPY.sourceHighlight}
                    </span>
                    {GROUNDED_DEMO_COPY.sourceSuffix}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* 3. HOW IT WORKS — SCROLL-LINKED LIME PROGRESS LINE */}
          <div className="lp-band-alt">
            <section id="how-it-works" className="lp-section">
              <motion.div
                className="lp-section-head"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.46, ease: EASE_OUT_EXPO }}
              >
                <div className="lp-eyebrow">How it works</div>
                <h2 className="lp-h2">Five steps from raw document to cited answer.</h2>
                <AnimatedSwash width={96} trigger="inView" />
              </motion.div>

              <div ref={stepsWrapRef} className="lp-steps-wrap">
                {/* Scroll-linked horizontal lime track behind step icons (desktop) */}
                <div className="lp-steps-track" aria-hidden="true">
                  <motion.div
                    className="lp-steps-progress-fill"
                    style={{ scaleX: reducedMotion ? 1 : stepsProgress }}
                  />
                </div>

                <div className="lp-steps-row" role="list">
                  {HOW_IT_WORKS_STEPS.map((step, idx) => {
                    const Icon = STEP_ICONS[idx];
                    return (
                      <motion.div
                        key={step.num}
                        className="lp-step"
                        role="listitem"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={VIEWPORT_ONCE}
                        transition={{ duration: 0.48, delay: idx * 0.07, ease: EASE_OUT_EXPO }}
                      >
                        <div className="lp-step-circle" aria-hidden="true">
                          <Icon size={22} strokeWidth={1.75} className="lp-step-icon" />
                        </div>
                        <span className="lp-step-num">{step.num}</span>
                        <h3 className="lp-step-title">{step.title}</h3>
                        <p className="lp-step-desc">{step.desc}</p>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          {/* 4. USE CASES — ACCESSIBLE ARIA TABS & SINGLE LARGE OUTCOME CARD */}
          <div className="lp-band">
            <section id="use-cases" className="lp-section">
              <motion.div
                className="lp-section-head"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.46, ease: EASE_OUT_EXPO }}
              >
                <div className="lp-eyebrow">Use cases · Sample data</div>
                <h2 className="lp-h2">Built for documents with real access boundaries.</h2>
                <AnimatedSwash width={96} trigger="inView" />
                <p className="lp-lead">
                  Switch scenarios to see how caller identity shapes verified, partial, and denied outcomes.
                </p>
              </motion.div>

              <div className="lp-uc-tabs-wrap">
                <div role="tablist" aria-label="Use case scenarios" className="lp-uc-tablist">
                  {USE_CASES.map((uc, idx) => {
                    const isSelected = activeUseCase === idx;
                    return (
                      <button
                        key={uc.id}
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        id={`lp-uc-tab-${uc.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-controls={`lp-uc-panel-${uc.id}`}
                        tabIndex={isSelected ? 0 : -1}
                        className={`lp-uc-tab ${isSelected ? 'is-active' : ''}`}
                        onClick={() => setActiveUseCase(idx)}
                        onKeyDown={(e) => handleUseCaseKeyDown(e, idx)}
                      >
                        <span>{uc.tabLabel}</span>
                        <span className={`badge badge-${uc.outcomeTone} lp-uc-tab-chip`}>
                          {uc.outcomeStatus}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                id={`lp-uc-panel-${currentUseCase.id}`}
                role="tabpanel"
                aria-labelledby={`lp-uc-tab-${currentUseCase.id}`}
                tabIndex={0}
                className="lp-uc-panel"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentUseCase.id}
                    className="lp-uc-panel-grid"
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                  >
                    <div className="lp-uc-panel-copy">
                      <div className="lp-uc-panel-head">
                        <h3 style={{ fontSize: 22, fontWeight: 600 }}>{currentUseCase.title}</h3>
                        <span className="badge badge-sample">
                          <span className="badge-dot" aria-hidden="true" />
                          Sample data
                        </span>
                      </div>

                      <div className="lp-quote">
                        <span className="lp-quote-text">&ldquo;{currentUseCase.question}&rdquo;</span>
                      </div>

                      <div className="lp-uc-acl-row">
                        <span className="mono lp-uc-label">Who can see this / caller scope</span>
                        <div className="lp-uc-principals">
                          {currentUseCase.principals.map((p) => (
                            <span key={p} className="lp-who-chip">
                              {p}
                            </span>
                          ))}
                        </div>
                        <span className="lp-uc-req">{currentUseCase.requiredAccess}</span>
                      </div>

                      <div className={`lp-uc-outcome tone-${currentUseCase.outcomeTone}`}>
                        <div className="lp-uc-outcome-head">
                          <span className="mono lp-uc-label">Outcome</span>
                          <span className={`badge badge-${currentUseCase.outcomeTone}`}>
                            <span className="badge-dot" aria-hidden="true" />
                            {currentUseCase.outcomeStatus}
                          </span>
                        </div>
                        <p className="lp-uc-outcome-text">{currentUseCase.outcomeSummary}</p>
                        <span className="mono lp-uc-outcome-meta">{currentUseCase.outcomeMeta}</span>
                      </div>
                    </div>

                    <div className="lp-uc-panel-art">
                      <AnimatedLandingArt
                        name={currentUseCase.illustration}
                        reducedMotion={reducedMotion}
                        maxWidth={250}
                        decorative
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </section>
          </div>

          {/* 4b. FEATURES — SPOTLIGHT BENTO GRID */}
          <div className="lp-band-alt">
            <section id="features" className="lp-section">
              <motion.div
                className="lp-section-head"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.46, ease: EASE_OUT_EXPO }}
              >
                <div className="lp-eyebrow">Features</div>
                <h2 className="lp-h2">Designed to stay honest under pressure.</h2>
                <AnimatedSwash width={88} trigger="inView" />
              </motion.div>

              <div className="lp-grid-3">
                {FEATURES.map((feat, idx) => {
                  const Icon = FEATURE_ICONS[idx];
                  return (
                    <SpotlightCard key={feat.title} delay={idx * 0.06}>
                      <div className="lp-feat-icon" aria-hidden="true">
                        <Icon size={20} strokeWidth={1.75} />
                      </div>
                      <h3 style={{ fontSize: 17, fontWeight: 600 }}>{feat.title}</h3>
                      <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                        {feat.desc}
                      </p>
                    </SpotlightCard>
                  );
                })}
              </div>
            </section>
          </div>

          {/* 5. FAIL-CLOSED RELEASE GATE — SEQUENTIAL VERIFICATION CHECKOFF */}
          <div className="lp-band">
            <section className="lp-section">
              <motion.div
                className="lp-section-head"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.46, ease: EASE_OUT_EXPO }}
              >
                <div className="lp-eyebrow">Fail-closed release gate · Sample data</div>
                <h2 className="lp-h2">If any check fails, nothing is published.</h2>
                <AnimatedSwash width={96} trigger="inView" />
                <p className="lp-lead">
                  Component E re-verifies five independent invariants before committing an answer. Static preview below.
                </p>
              </motion.div>

              <div ref={gateRef} className="lp-gate-mock">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span className="mono" style={{ fontSize: 11, fontWeight: 600, color: 'var(--ink)' }}>
                      COMMIT GATE CHECKLIST
                    </span>
                    <span className="badge badge-sample">
                      <span className="badge-dot" aria-hidden="true" />
                      Sample data
                    </span>
                  </div>
                  {FAIL_CLOSED_CHECKS.map((chk, idx) => {
                    const rowDelay = idx * 0.16;
                    return (
                      <motion.div
                        key={chk.name}
                        className="lp-check-row"
                        initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                        animate={
                          gateInView || reducedMotion
                            ? { opacity: 1, y: 0 }
                            : { opacity: 0, y: 10 }
                        }
                        transition={{ duration: 0.34, delay: rowDelay, ease: EASE_OUT_EXPO }}
                      >
                        {!reducedMotion && gateInView && (
                          <motion.span
                            className="lp-check-shimmer"
                            aria-hidden="true"
                            initial={{ x: '-110%', opacity: 0 }}
                            animate={{ x: '115%', opacity: [0, 0.9, 0] }}
                            transition={{ duration: 0.42, delay: rowDelay, ease: EASE_OUT_EXPO }}
                          />
                        )}
                        <div style={{ position: 'relative', zIndex: 1 }}>
                          <div className="lp-check-name">{chk.name}</div>
                          <div className="lp-check-detail">{chk.detail}</div>
                        </div>
                        <motion.span
                          className="badge badge-emerald lp-check-pill"
                          initial={reducedMotion ? { scale: 1, opacity: 1 } : { scale: 0.78, opacity: 0 }}
                          animate={
                            gateInView || reducedMotion
                              ? { scale: 1, opacity: 1 }
                              : { scale: 0.78, opacity: 0 }
                          }
                          transition={{
                            duration: 0.28,
                            delay: reducedMotion ? 0 : rowDelay + 0.12,
                            ease: EASE_OUT_EXPO,
                          }}
                        >
                          <Check size={11} strokeWidth={2.8} aria-hidden="true" />
                          {chk.status}
                        </motion.span>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="lp-gate-arts">
                  <AnimatedLandingArt
                    name="landing-security"
                    reducedMotion={reducedMotion}
                    alt="Character holding a shield and a key card"
                    maxWidth={220}
                  />
                  <AnimatedLandingArt
                    name="evidence-gate"
                    reducedMotion={reducedMotion}
                    alt="Character stamping a checklist beside a barrier gate"
                    maxWidth={210}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* 6. ARCHITECTURE FLOW — DARK #1C1C1C BAND & 460PX 3D PANEL */}
          <div className="lp-band-dark">
            <section id="architecture" className="lp-section" ref={archRef}>
              <motion.div
                className="lp-section-head"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.46, ease: EASE_OUT_EXPO }}
              >
                <div className="lp-eyebrow">Architecture</div>
                <h2 className="lp-h2">Two paths, five clear boundaries.</h2>
                <AnimatedSwash width={88} trigger="inView" />
                <p className="lp-lead">
                  Offline intake (A → B) prepares protected, ACL-tagged chunks. Online retrieval
                  (C ⇄ B → D → E) answers queries under strict budgets and release gates.
                </p>
              </motion.div>

              <ArchitectureFlow reducedMotion={reducedMotion} />

              <div className="lp-rails-band">
                <span>Security rails and bounded loops run across every stage</span>
                <span className="mono" style={{ fontSize: 11, color: 'var(--text-on-dark-muted)' }}>
                  OFFLINE: A → B · ONLINE: E → C ⇄ B → D → E
                </span>
              </div>

              {show3D && (
                <div className="lp-scene-wrap">
                  <ErrorBoundary fallbackTitle="3D architecture preview unavailable (WebGL not available)">
                    <Suspense
                      fallback={
                        <div
                        style={{
                          minHeight: 460,
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--text-on-dark-muted)',
                          fontSize: 13,
                        }}
                      >
                        Loading interactive 3D architecture…
                      </div>
                    }
                  >
                    <LazyPipelineScene3D
                      mode="architecture"
                      selectedComponent="C"
                      onSelectComponent={() => {}}
                      simulationPulse={{ active: false, variant: 'happy', key: 0 }}
                      docs={INITIAL_CORPUS}
                      identity={STATIC_IDENTITY}
                      reducedMotion={reducedMotion}
                      height={460}
                    />
                    </Suspense>
                  </ErrorBoundary>
                </div>
              )}
            </section>
          </div>

          {/* TEAM */}
          <div className="lp-band">
            <section id="team" className="lp-section">
              <motion.div
                className="lp-section-head"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.46, ease: EASE_OUT_EXPO }}
              >
                <div className="lp-eyebrow">Team</div>
                <h2 className="lp-h2">Five components, one shared contract.</h2>
                <AnimatedSwash width={88} trigger="inView" />
                <p className="lp-lead">
                  Owner names are read from the same <code className="code-inline">src/config/owners.ts</code> file as the dashboard.
                </p>
              </motion.div>

              <div className="lp-team-grid">
                {COMPONENT_OWNERS.map((member, idx) => (
                  <motion.article
                    key={member.id}
                    className="lp-team-card"
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: 0.44, delay: idx * 0.05, ease: EASE_OUT_EXPO }}
                  >
                    <div className="lp-owner-orbit-wrap">
                      <svg
                        className={`lp-owner-orbit-svg ${reducedMotion ? '' : 'is-spinning'}`.trim()}
                        viewBox="0 0 72 72"
                        fill="none"
                        aria-hidden="true"
                        style={{ animationDuration: `${12 + idx * 1.1}s` }}
                      >
                        <circle
                          cx="36"
                          cy="36"
                          r="33.5"
                          stroke="var(--line-strong)"
                          strokeWidth="1.25"
                          strokeDasharray="4 5"
                        />
                        <circle
                          cx="36"
                          cy="2.5"
                          r="3.2"
                          fill="var(--accent-lime)"
                          stroke="var(--ink)"
                          strokeWidth="1.2"
                        />
                      </svg>
                      <OwnerPortrait id={member.id} />
                    </div>
                    <span className="mono" style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 4 }}>
                      {member.name}
                    </span>
                    <h3 style={{ fontSize: 14, fontWeight: 600 }}>{member.role}</h3>
                    <span className="lp-owner-pill">{member.owner}</span>
                  </motion.article>
                ))}
              </div>
            </section>
          </div>

          {/* 7. FAQ — SMOOTH ANIMATEPRESENCE ACCORDION */}
          <div className="lp-band-alt">
            <section id="faq" className="lp-section">
              <motion.div
                className="lp-section-head"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.46, ease: EASE_OUT_EXPO }}
              >
                <div className="lp-eyebrow">FAQ</div>
                <h2 className="lp-h2">Honest answers about what this does today.</h2>
                <AnimatedSwash width={88} trigger="inView" />
              </motion.div>

              <div className="lp-faq-list">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className="lp-faq-item">
                      <button
                        type="button"
                        className="lp-faq-q"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                      >
                        <span>{item.q}</span>
                        <motion.span
                          className="lp-faq-chevron"
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                          aria-hidden="true"
                        >
                          <ChevronDown size={18} />
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            key="answer"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                            style={{ overflow: 'hidden' }}
                          >
                            <div className="lp-faq-a">{item.a}</div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* CLOSING BAND — Black (#1C1C1C) rounded card with lime CTA */}
          <div className="lp-band">
            <section className="lp-section">
              <motion.div
                className="lp-closing"
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
              >
                <h2 className="lp-h2">{CLOSING_COPY.title}</h2>
                <p className="lp-lead" style={{ maxWidth: 520, marginTop: 0 }}>
                  {CLOSING_COPY.subtitle}
                </p>
                <div className="lp-hero-ctas" style={{ marginTop: 6 }}>
                  <a href="/app" className="btn-lime btn-lg lp-cta-press" onClick={handleOpenApp}>
                    {CLOSING_COPY.primaryCta}
                    <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                  </a>
                  <a href="#architecture" className="lp-btn-outline-dark lp-cta-press">
                    {CLOSING_COPY.secondaryCta}
                  </a>
                </div>
              </motion.div>
            </section>
          </div>
        </main>

        {/* CALM FOOTER */}
        <footer className="lp-footer">
          <span>Grounded RAG Harness · FastAPI + React + TypeScript + Three.js</span>
          <span>{FOOTER_CREDIT}</span>
        </footer>
      </div>
    </MotionConfig>
  );
};

export default LandingPage;

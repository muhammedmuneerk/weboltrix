import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { brandAssets } from "../data/siteData.js";

gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────────────────────────────────────────────────────────────
   Home hero: a pinned scroll journey.
   The camera flies forward through floating website screens. Each one is a
   little better than the last, ending on a premium one. Scroll position is the
   only input: one scrubbed GSAP timeline drives a single `render()` that places
   the screens, splits the wordmark and swaps the text beats.

   Tune here:
     RUNWAY      scroll distance, as a multiple of the screen height [desktop, mobile]
     GAP         depth between screens (px)
     START_Z     how far back the camera starts (px, negative = further away)
     END_Z       how close the camera gets to the last screen (px)
     BEATS       when each text block fades in / out (0 → 1 of the scroll)
     SPLIT_END   scroll point where the wordmark has fully split apart
   Colors all come from the theme tokens (palette.css / assignments.css).
   ───────────────────────────────────────────────────────────────────────────── */

const RUNWAY = [4.6, 3.8];
const PERSPECTIVE = 1100;
const GAP = 480;
const START_Z = -500;
const END_Z = 0.12 * PERSPECTIVE;
const SPLIT_END = 0.17;

// [fade in from, fully in at, start fading out, gone by]
const BEATS = [
  [0, 0, 0.09, 0.15],
  [0.19, 0.24, 0.5, 0.56],
  [0.6, 0.65, 0.76, 0.81],
  [0.85, 0.9, 1.1, 1.2],
];

const SCREENS = [
  { kind: "slow", tag: "Slow to load" },
  { kind: "cluttered", tag: "Cluttered layout" },
  { kind: "desktop", tag: "Not mobile-ready" },
  { kind: "premium", tag: "Rebuilt by Weboltrix" },
];

const TAGLINE = "We build premium websites that bring customers.";
const SUBCOPY = "Turn your business into a premium brand that attracts customers automatically.";
const PROOF = "Helping local brands like Amor turn visitors into customers";

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const css = `
  .hj-camera {
    --hj-w: min(54vw, 66svh);
    --hj-ar: 16 / 10;
    perspective: ${PERSPECTIVE}px;
    perspective-origin: 50% 46%;
  }
  @media (max-width: 767px) {
    .hj-camera { --hj-w: min(70vw, 34svh); --hj-ar: 4 / 5; }
  }
  .hj-scene { position: absolute; inset: 0; transform-style: preserve-3d; will-change: transform; }
  .hj-plane { position: absolute; left: 50%; top: 46%; width: var(--hj-w); aspect-ratio: var(--hj-ar); will-change: transform, opacity; }
  .hj-floor {
    position: absolute; left: 50%; top: 46%;
    width: 6000px; height: 6900px; margin-left: -3000px; margin-top: -3450px;
    transform: translate3d(0, 330px, -2550px) rotateX(90deg);
    background-image:
      linear-gradient(var(--line-a009) 1px, transparent 1px),
      linear-gradient(90deg, var(--line-a009) 1px, transparent 1px);
    background-size: 120px 120px;
    -webkit-mask-image: linear-gradient(to bottom, transparent 0%, var(--mask-solid) 45%);
    mask-image: linear-gradient(to bottom, transparent 0%, var(--mask-solid) 45%);
  }
  .hj-glow {
    position: absolute; left: 50%; top: 46%; width: min(120vw, 80rem); aspect-ratio: 1;
    transform: translate(-50%, -50%); border-radius: 9999px; opacity: 0; pointer-events: none;
    background: radial-gradient(circle, var(--glow-a028), transparent 62%);
  }
  .hj-wordmark { top: 46%; transform: translateY(-50%); }
  .hj-word {
    display: flex; justify-content: center; white-space: nowrap;
    font-weight: 900; letter-spacing: -0.045em; line-height: 0.82;
    font-size: min(14.5vw, 17rem);
  }
  .hj-half { display: block; will-change: transform; }
  .hj-cue-line { animation: hj-cue 1.8s ease-in-out infinite; }
  @keyframes hj-cue { 0% { transform: translateY(-100%); } 100% { transform: translateY(200%); } }
  @media (prefers-reduced-motion: reduce) { .hj-cue-line { animation: none; } }
`;

/* ───────── The floating screens (shapes only, no text) ───────── */

const CLUTTER = ["col-span-2", "col-span-1", "col-span-3", "col-span-1", "col-span-2", "col-span-1"];

const BODIES = {
  slow: (
    <div className="flex h-full flex-col gap-[6%] opacity-70">
      <span className="h-2 w-1/3 rounded-full bg-layer/15" />
      <div className="relative flex-1 rounded-xl bg-layer/[0.06]">
        <span className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-2 border-line/20 border-t-line/70 motion-reduce:animate-none" />
      </div>
      <span className="h-2 w-3/4 rounded-full bg-layer/10" />
      <span className="h-1 w-full overflow-hidden rounded-full bg-layer/10">
        <span className="block h-full w-[38%] bg-layer/40" />
      </span>
    </div>
  ),
  cluttered: (
    <div className="grid h-full grid-cols-6 content-start gap-1.5 opacity-80">
      {Array.from({ length: 22 }, (_, i) => (
        <span
          key={i}
          className={`${CLUTTER[i % CLUTTER.length]} rounded-sm ${i % 4 === 0 ? "bg-layer/20" : "bg-layer/10"}`}
          style={{ height: 10 + ((i * 7) % 19) }}
        />
      ))}
    </div>
  ),
  desktop: (
    <div className="relative h-full overflow-hidden opacity-80">
      <div className="flex h-full w-[140%] gap-[4%]">
        {[0, 1, 2].map((col) => (
          <div key={col} className="flex flex-1 flex-col gap-2">
            <span className="h-[45%] rounded-lg bg-layer/[0.08]" />
            <span className="h-2 w-4/5 rounded-full bg-layer/15" />
            <span className="h-2 w-3/5 rounded-full bg-layer/10" />
          </div>
        ))}
      </div>
      <div className="absolute bottom-[2%] right-[3%] flex aspect-[9/16] h-[52%] items-center justify-center overflow-hidden rounded-lg border border-line/30 bg-canvas/80">
        <span aria-hidden="true" className="text-lg font-black text-content/50">
          ×
        </span>
      </div>
    </div>
  ),
  premium: (
    <div className="flex h-full flex-col gap-[7%]">
      <div className="flex items-center justify-between">
        <img data-color-asset="brand" src={brandAssets.logoSquare} alt="" className="h-4 w-auto object-contain" />
        <div className="flex items-center gap-3">
          {[0, 1, 2].map((link) => (
            <span key={link} className="h-1 w-6 rounded-full bg-layer/30" />
          ))}
          <span className="h-4 w-12 rounded-full bg-action" />
        </div>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[1.1fr_0.9fr] gap-[5%]">
        <div className="flex flex-col justify-center gap-2.5">
          <span className="h-3 w-[88%] rounded-full bg-heading" />
          <span className="h-3 w-[62%] rounded-full bg-heading" />
          <span className="mt-1 h-1.5 w-[75%] rounded-full bg-layer/25" />
          <span className="h-1.5 w-[55%] rounded-full bg-layer/25" />
          <div className="mt-2 flex gap-2">
            <span className="h-5 w-16 rounded-full bg-action" />
            <span className="h-5 w-14 rounded-full border border-line/30" />
          </div>
        </div>
        <div className="rounded-xl bg-gradient-to-br from-[color:var(--ambient)] to-[color:var(--surface-control-active)] shadow-glow" />
      </div>
      <div className="grid grid-cols-3 gap-[4%]">
        {[0, 1, 2].map((stat) => (
          <span key={stat} className="h-5 rounded-lg border border-line/15 bg-layer/[0.06]" />
        ))}
      </div>
    </div>
  ),
};

function Screen({ kind }) {
  const premium = kind === "premium";
  return (
    <div
      className={`flex h-full w-full flex-col overflow-hidden rounded-[1.4rem] border ${
        premium
          ? "border-signal bg-[color:var(--surface-recessed)] shadow-glow"
          : "border-line/15 bg-[color:var(--surface-panel)] shadow-premium"
      }`}
    >
      <div className="flex items-center gap-1.5 border-b border-line/10 px-4 py-2.5">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="h-1.5 w-1.5 rounded-full bg-layer/25" />
        ))}
        <span className="ml-3 h-3 w-[42%] rounded-full bg-layer/10" />
      </div>
      <div className="relative min-h-0 flex-1 p-[5%]">{BODIES[kind]}</div>
    </div>
  );
}

function Actions({ className = "" }) {
  return (
    <div className={`hero-actions grid grid-cols-2 gap-3 sm:flex sm:flex-wrap ${className}`}>
      <Link to="/contact" className="premium-button-light px-3 text-center text-[13px] sm:px-6 sm:text-sm">
        Get Your Website
      </Link>
      <Link to="/work" className="premium-button-dark px-3 text-center text-[13px] sm:px-6 sm:text-sm">
        View Our Work
      </Link>
    </div>
  );
}

/* ───────── Scroll motion ───────── */

function useHeroMotion(stageRef, enabled) {
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || !enabled) return undefined;

    const refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    const mm = gsap.matchMedia();

    mm.add({ isMobile: "(max-width: 767px)", isDesktop: "(min-width: 768px)" }, (context) => {
      const { isMobile } = context.conditions;

      const camera = stage.querySelector("[data-hj-camera]");
      const scene = stage.querySelector("[data-hj-scene]");
      const floor = stage.querySelector("[data-hj-floor]");
      const glow = stage.querySelector("[data-hj-glow]");
      const left = stage.querySelector("[data-hj-left]");
      const right = stage.querySelector("[data-hj-right]");
      const wordmark = stage.querySelector("[data-hj-wordmark]");
      const cue = stage.querySelector("[data-hj-cue]");
      const progress = stage.querySelector("[data-hj-progress]");
      const planes = gsap.utils.toArray(stage.querySelectorAll("[data-hj-plane]"));
      const beats = gsap.utils.toArray(stage.querySelectorAll("[data-hj-beat]"));

      const lastZ = (planes.length - 1) * GAP + END_Z;
      const state = { p: 0 };

      const show = (el, opacity, y = 0) => {
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        el.style.pointerEvents = opacity > 0.6 ? "auto" : "none";
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      };

      const render = () => {
        const p = state.p;
        const vw = window.innerWidth;
        const cam = START_Z + (lastZ - START_Z) * p;

        scene.style.transform = `translate3d(0, 0, ${cam.toFixed(1)}px)`;
        floor.style.backgroundPositionY = `${cam.toFixed(1)}px`;

        planes.forEach((el, i) => {
          const local = cam - i * GAP;
          const side = i % 2 === 0 ? -1 : 1;
          const arrive = smooth(-1500, 0, local);
          const fadeIn = smooth(-2300, -1500, local);
          const fadeOut = i === planes.length - 1 ? 0 : smooth(0.1 * PERSPECTIVE, 0.4 * PERSPECTIVE, local);
          const opacity = fadeIn * (1 - fadeOut);
          el.style.opacity = opacity.toFixed(3);
          el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
          el.style.transform =
            `translate3d(calc(-50% + ${(side * (1 - arrive) * vw * 0.16).toFixed(1)}px), -50%, ${-i * GAP}px) ` +
            `rotateY(${(-side * (1 - arrive) * 24).toFixed(2)}deg) rotateX(${((1 - arrive) * 6).toFixed(2)}deg)`;
        });

        // Wordmark: one word at rest, splits apart and leaves as the camera moves
        const split = smooth(0, SPLIT_END, p);
        left.style.transform = `translate3d(${(-split * vw * 0.62).toFixed(1)}px, 0, 0)`;
        right.style.transform = `translate3d(${(split * vw * 0.62).toFixed(1)}px, 0, 0)`;
        wordmark.style.opacity = (1 - smooth(0.05, 0.18, p)).toFixed(3);

        beats.forEach((el, i) => {
          const [a, b, c, d] = BEATS[i];
          const inn = i === 0 ? 1 : smooth(a, b, p);
          const out = smooth(c, d, p);
          show(el, inn * (1 - out), (1 - inn) * 28 - out * 20);
        });

        glow.style.opacity = smooth(0.6, 0.95, p).toFixed(3);
        cue.style.opacity = (1 - smooth(0.02, 0.08, p)).toFixed(3);
        progress.style.transform = `scaleX(${p.toFixed(4)})`;
      };

      render();

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${window.innerHeight * RUNWAY[isMobile ? 1 : 0]}`,
          pin: true,
          anticipatePin: 1,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      timeline.to(state, { p: 1, ease: "none", duration: 1, onUpdate: render });

      // Desktop only: the camera looks a few degrees toward the pointer
      let stopPointer;
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const look = { x: 0, y: 0 };
        const applyLook = () => {
          camera.style.perspectiveOrigin = `${50 + look.x * 5}% ${46 + look.y * 4}%`;
        };
        const onMove = (event) => {
          const rect = stage.getBoundingClientRect();
          gsap.to(look, {
            x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
            y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
            duration: 0.6,
            ease: "power2.out",
            overwrite: true,
            onUpdate: applyLook,
          });
        };
        stage.addEventListener("pointermove", onMove, { passive: true });
        stopPointer = () => {
          stage.removeEventListener("pointermove", onMove);
          gsap.killTweensOf(look);
          camera.style.perspectiveOrigin = "";
        };
      }

      return () => {
        stopPointer?.();
        timeline.scrollTrigger?.kill();
        timeline.kill();
      };
    });

    return () => {
      window.cancelAnimationFrame(refreshFrame);
      mm.revert();
    };
  }, [stageRef, enabled]);
}

/* ───────── Component ───────── */

export default function HeroJourney() {
  const stageRef = useRef(null);

  // With reduced motion there is no pin: a calm static hero instead
  const [reduce] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useHeroMotion(stageRef, !reduce);

  if (reduce) {
    return (
      <section data-color-scope="home-hero" className="hero-mesh relative isolate overflow-hidden pb-16 pt-28 lg:pb-24 lg:pt-36">
        <div className="fine-grid absolute inset-0 z-0" />
        <div className="container-premium relative z-10 grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <h1 className="font-black leading-[0.85] tracking-tighter" style={{ fontSize: "min(18vw, 9rem)" }}>
              Weboltrix
            </h1>
            <p className="hero-title mt-8 max-w-xl text-3xl font-black leading-[1.08] tracking-tight text-balance sm:text-4xl">
              {TAGLINE}
            </p>
            <p className="hero-copy mt-4 max-w-md text-base leading-7 text-content/64">{SUBCOPY}</p>
            <Actions className="mt-8" />
          </div>
          <div className="mx-auto aspect-[16/10] w-full max-w-xl">
            <Screen kind="premium" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={stageRef}
      data-color-scope="home-hero"
      className="hero-mesh relative isolate h-[100svh] min-h-[34rem] overflow-hidden"
    >
      <style>{css}</style>

      {/* The 3D scene: a grid floor, a glow, and the screens the camera flies through */}
      <div data-hj-camera aria-hidden="true" className="hj-camera absolute inset-0 z-0">
        <div data-hj-glow className="hj-glow" />
        <div data-hj-floor className="hj-floor" />
        <div data-hj-scene className="hj-scene">
          {SCREENS.map((screen) => (
            <div key={screen.kind} data-hj-plane className="hj-plane">
              <span
                className={`absolute -top-8 left-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-bold ${
                  screen.kind === "premium"
                    ? "border-signal bg-selection text-on-selection"
                    : "border-line/20 bg-canvas text-content/60"
                }`}
              >
                {screen.tag}
              </span>
              <Screen kind={screen.kind} />
            </div>
          ))}
        </div>
      </div>

      {/* Wordmark: the page's h1, split in two as you scroll */}
      <h1 data-hj-wordmark className="hj-wordmark pointer-events-none absolute inset-x-0 z-10">
        <span className="sr-only">Weboltrix, premium web design agency</span>
        <span aria-hidden="true" className="hj-word">
          <span data-hj-left className="hj-half">
            WEBO
          </span>
          <span data-hj-right className="hj-half">
            LTRIX
          </span>
        </span>
      </h1>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[48%] bg-gradient-to-t from-canvas/90 via-canvas/70 to-transparent" />

      {/* Text beats: each one lives in the same grid cell and takes its turn */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 pb-8 sm:pb-10">
        <div className="container-premium grid">
          <div data-hj-beat className="flex flex-col gap-6 [grid-area:1/1] lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="hero-kicker eyebrow">Premium web design agency</p>
              <p className="hero-title mt-3 text-[1.65rem] font-black leading-[1.08] tracking-tight text-balance sm:text-4xl lg:text-5xl">
                {TAGLINE}
              </p>
              <p className="hero-copy mt-3 max-w-md text-sm leading-6 text-content/64 sm:text-base">{SUBCOPY}</p>
            </div>
            <div className="lg:text-right">
              <Actions className="lg:justify-end" />
              <p className="hero-proof mt-4 hidden max-w-xs text-sm font-bold leading-6 text-content/62 sm:block lg:ml-auto">
                {PROOF}
              </p>
            </div>
          </div>

          <div data-hj-beat className="max-w-3xl [grid-area:1/1]">
            <p className="text-3xl font-black leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Most websites lose customers before they even load properly.
            </p>
          </div>

          <div data-hj-beat className="max-w-3xl [grid-area:1/1]">
            <p className="text-3xl font-black leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              We rebuild them into fast, mobile-first, premium experiences.
            </p>
          </div>

          <div data-hj-beat className="flex flex-col gap-6 [grid-area:1/1] lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-3xl text-3xl font-black leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Premium from the first scroll, built to bring customers.
            </p>
            <Actions className="lg:justify-end" />
          </div>
        </div>
      </div>

      <div
        data-hj-cue
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 items-center gap-3 lg:flex [writing-mode:vertical-rl]"
      >
        <span className="text-xs font-bold tracking-[0.2em] text-content/50">Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-layer/15">
          <span className="hj-cue-line absolute inset-x-0 top-0 h-1/2 bg-emphasis" />
        </span>
      </div>

      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-30 h-px bg-layer/10">
        <div data-hj-progress className="h-full origin-left bg-emphasis" style={{ transform: "scaleX(0)" }} />
      </div>
    </section>
  );
}

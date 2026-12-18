import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────────────────────────────────────────────────────────────
   Home hero: pinned scroll journey driven by a pre-rendered video.
   One solid browser-window slab; the camera orbits it as you scroll. The clip is
   exported as a WebP frame sequence (public/hero-seq/d = desktop 16:9,
   public/hero-seq/m = mobile 9:16) and drawn on a canvas. Scroll position picks
   the frame, so scrolling plays the camera move forward and backward.

   Frames are evenly spaced (constant camera speed), so scroll maps straight to time.

   What happens in the video, and which text block goes with it:
     opening   intact slab, loading               -> wordmark + tagline + buttons
     problem   the slab breaks apart              -> "Most websites lose customers..."
     rebuild   edge-on turn, panels lock in       -> "We rebuild them into..."
     final     the finished dark interface        -> "Premium from the first scroll..."

   Tune here:
     FRAMES        number of files in each folder (f0001.webp ... fNNNN.webp)
     RUNWAY        scroll distance as a multiple of the screen height [desktop, mobile]
     BEATS         when each text block fades in / out (0 to 1 of the scroll), per device
     SPLIT_END     scroll point where the wordmark has fully split apart
     DESKTOP_ZOOM / DESKTOP_LIFT   nudge the video up and in so the slab clears the text
   ───────────────────────────────────────────────────────────────────────────── */

const FRAMES = { d: 192, m: 177 };
const RUNWAY = [5.2, 4.4];
const SPLIT_END = 0.1;
const DESKTOP_ZOOM = 1.08;
const DESKTOP_LIFT = 0.04;

// [fade in from, fully in at, start fading out, gone by]
// Times differ per device because the two videos were generated separately.
const BEATS = {
  d: [
    [0, 0, 0.08, 0.13],
    [0.12, 0.17, 0.31, 0.37],
    [0.42, 0.48, 0.72, 0.78],
    [0.83, 0.88, 1.1, 1.2],
  ],
  m: [
    [0, 0, 0.08, 0.13],
    [0.13, 0.18, 0.3, 0.36],
    [0.4, 0.46, 0.7, 0.76],
    [0.81, 0.86, 1.1, 1.2],
  ],
};

const TAGLINE = "We build premium websites that bring customers.";
const SUBCOPY = "Turn your business into a premium brand that attracts customers automatically.";
const PROOF = "Helping local brands like Amor turn visitors into customers";

const frameUrl = (set, n) => `/hero-seq-v2/hero-seq/${set}/f${String(n).padStart(4, "0")}.webp`;

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const css = `
  .hs-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  /* The floating chat button would sit on the hero buttons while the hero is pinned */
  html.hero-active [data-color-scope="whatsapp-float"] { opacity: 0; pointer-events: none; transform: translateY(0.5rem); }
  .hs-wordmark { top: 46%; transform: translateY(-50%); }
  .hs-word {
    display: flex; justify-content: center; white-space: nowrap;
    font-weight: 900; letter-spacing: -0.045em; line-height: 0.82;
    font-size: min(14.5vw, 17rem);
  }
  .hs-half { display: block; will-change: transform; }
  .hs-cue-line { animation: hs-cue 1.8s ease-in-out infinite; }
  @keyframes hs-cue { 0% { transform: translateY(-100%); } 100% { transform: translateY(200%); } }
  @media (prefers-reduced-motion: reduce) { .hs-cue-line { animation: none; } }
`;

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
      const set = isMobile ? "m" : "d";
      const frameCount = FRAMES[set];
      const beatDefs = BEATS[set];

      const canvas = stage.querySelector("[data-hs-canvas]");
      const left = stage.querySelector("[data-hs-left]");
      const right = stage.querySelector("[data-hs-right]");
      const wordmark = stage.querySelector("[data-hs-wordmark]");
      const cue = stage.querySelector("[data-hs-cue]");
      const progress = stage.querySelector("[data-hs-progress]");
      const beats = gsap.utils.toArray(stage.querySelectorAll("[data-hs-beat]"));
      const g = canvas.getContext("2d");

      /* ── Frames: load the first one right away, the rest in the background ── */
      const frames = new Array(frameCount).fill(null);
      let cancelled = false;
      let current = 0;

      const load = (i) =>
        new Promise((resolve) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => {
            frames[i] = img;
            if (!cancelled && i === nearest(current)) draw(current);
            resolve();
          };
          img.onerror = resolve;
          img.src = frameUrl(set, i + 1);
        });

      (async () => {
        await load(0);
        for (let i = 1; i < frameCount && !cancelled; i += 6) {
          await Promise.all(Array.from({ length: 6 }, (_, k) => (i + k < frameCount ? load(i + k) : null)));
        }
      })();

      // The closest frame that has already arrived (so fast scrolling never shows a blank)
      function nearest(i) {
        for (let d = 0; d < frameCount; d += 1) {
          if (frames[i - d]) return i - d;
          if (frames[i + d]) return i + d;
        }
        return -1;
      }

      function draw(i) {
        const at = nearest(i);
        const img = at >= 0 ? frames[at] : null;
        if (!img) return;
        const W = canvas.width;
        const H = canvas.height;
        // Fill the screen (cover). Desktop is nudged up and in so the slab clears the text below.
        const scale = Math.max(W / img.width, H / img.height) * (isMobile ? 1 : DESKTOP_ZOOM);
        const dw = img.width * scale;
        const dh = img.height * scale;
        const x = (W - dw) / 2;
        const y = (H - dh) / 2 - (isMobile ? 0 : DESKTOP_LIFT * H);
        g.clearRect(0, 0, W, H);
        g.drawImage(img, x, y, dw, dh);
      }

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(stage.clientWidth * dpr);
        canvas.height = Math.round(stage.clientHeight * dpr);
        draw(current);
      };
      resize();
      window.addEventListener("resize", resize);

      /* ── Everything else is driven by one number: scroll progress p ── */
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

        const index = Math.round(p * (frameCount - 1));
        if (index !== current) {
          current = index;
          draw(current);
        }

        // Wordmark: one word at rest, splits apart and leaves as the camera moves
        const split = smooth(0, SPLIT_END, p);
        left.style.transform = `translate3d(${(-split * vw * 0.62).toFixed(1)}px, 0, 0)`;
        right.style.transform = `translate3d(${(split * vw * 0.62).toFixed(1)}px, 0, 0)`;
        wordmark.style.opacity = (1 - smooth(0.03, SPLIT_END, p)).toFixed(3);

        beats.forEach((el, i) => {
          const [a, b, c, d] = beatDefs[i];
          const inn = i === 0 ? 1 : smooth(a, b, p);
          const out = smooth(c, d, p);
          show(el, inn * (1 - out), (1 - inn) * 28 - out * 20);
        });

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
          scrub: 0.5,
          invalidateOnRefresh: true,
          onToggle: (self) => document.documentElement.classList.toggle("hero-active", self.isActive),
          onRefresh: (self) => document.documentElement.classList.toggle("hero-active", self.isActive),
        },
      });
      timeline.to(state, { p: 1, ease: "none", duration: 1, onUpdate: render });

      return () => {
        cancelled = true;
        document.documentElement.classList.remove("hero-active");
        window.removeEventListener("resize", resize);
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

export default function HeroSequence() {
  const stageRef = useRef(null);

  // With reduced motion there is no pin: a calm static hero with the final frame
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
          <picture>
            <source media="(max-width: 767px)" srcSet={frameUrl("m", FRAMES.m)} />
            <img
              src={frameUrl("d", FRAMES.d)}
              alt=""
              className="mx-auto aspect-video w-full max-w-xl rounded-[1.4rem] object-cover max-md:aspect-[9/16] max-md:max-w-xs"
            />
          </picture>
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

      <canvas data-hs-canvas aria-hidden="true" className="hs-canvas z-0" />

      {/* Wordmark: the page's h1, split in two as you scroll */}
      <h1 data-hs-wordmark className="hs-wordmark pointer-events-none absolute inset-x-0 z-10">
        <span className="sr-only">Weboltrix, premium web design agency</span>
        <span aria-hidden="true" className="hs-word">
          <span data-hs-left className="hs-half">
            WEBO
          </span>
          <span data-hs-right className="hs-half">
            LTRIX
          </span>
        </span>
      </h1>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[48%] bg-gradient-to-t from-canvas/90 via-canvas/70 to-transparent" />

      {/* Text beats: each one lives in the same grid cell and takes its turn */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 pb-8 sm:pb-10">
        <div className="container-premium grid">
          <div data-hs-beat className="flex flex-col gap-6 [grid-area:1/1] lg:flex-row lg:items-end lg:justify-between">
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

          <div data-hs-beat className="max-w-3xl [grid-area:1/1]">
            <p className="text-3xl font-black leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Most websites lose customers before they even load properly.
            </p>
          </div>

          <div data-hs-beat className="max-w-3xl [grid-area:1/1]">
            <p className="text-3xl font-black leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              We rebuild them into fast, mobile-first, premium experiences.
            </p>
          </div>

          <div data-hs-beat className="flex flex-col gap-6 [grid-area:1/1] lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-3xl text-3xl font-black leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Premium from the first scroll, built to bring customers.
            </p>
            <Actions className="lg:justify-end" />
          </div>
        </div>
      </div>

      <div
        data-hs-cue
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 items-center gap-3 lg:flex [writing-mode:vertical-rl]"
      >
        <span className="text-xs font-bold tracking-[0.2em] text-content/50">Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-layer/15">
          <span className="hs-cue-line absolute inset-x-0 top-0 h-1/2 bg-emphasis" />
        </span>
      </div>

      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-30 h-px bg-layer/10">
        <div data-hs-progress className="h-full origin-left bg-emphasis" style={{ transform: "scaleX(0)" }} />
      </div>
    </section>
  );
}
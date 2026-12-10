'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { useCallback, useEffect, useRef, useState } from 'react';

gsap.registerPlugin(Flip, useGSAP);

export type FlipItem = { src: string; alt: string; title: string; note?: string };

type Props = {
  items: FlipItem[];
  /** Seconds each picture stays before the gallery moves on by itself. 0 turns autoplay off. */
  interval?: number;
  /** How long the swap takes, in seconds. */
  duration?: number;
  className?: string;
};

const RING = 2 * Math.PI * 15; // the autoplay ring's circumference (radius 15 in a 36 box)

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A product/disaster gallery: one large viewer beside big thumbnails of every other picture, no slot ever empty.
 * Picking a thumbnail (or Next, Prev, or the autoplay) swaps the two with GSAP Flip.
 */
export function FlipGallery({ items, interval = 4.5, duration = 0.9, className = '' }: Props) {
  const root = useRef<HTMLElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const count = items.length;
  // Which picture is in the viewer, and which picture sits in each thumbnail slot.
  const [view, setView] = useState({ active: 0, slots: items.map((_, i) => i).slice(1) });
  // The picture the caption is showing: it changes halfway through the caption's own out-and-in, not at once.
  const [label, setLabel] = useState(0);
  const words = useRef<gsap.core.Timeline | null>(null);
  const placed = useRef(view); // what the layer was last fitted for
  const { active, slots } = view;

  const placeOf = (i: number, v: typeof view) =>
    root.current?.querySelector<HTMLElement>(
      i === v.active ? '[data-viewer]' : `[data-slot="${v.slots.indexOf(i)}"]`
    ) ?? null;
  const frames = () => gsap.utils.toArray<HTMLElement>('[data-frame]', root.current);

  // Put every picture straight onto its place (first paint, resizes).
  const settle = useCallback(() => {
    if (!root.current) return;
    frames().forEach((f, i) => {
      const target = placeOf(i, placed.current);
      if (target) {
        Flip.fit(f, target, { scale: false });
      }
    });
  }, []);

  useEffect(() => {
    settle();
    if (typeof ResizeObserver === 'undefined' || !root.current) return;
    const ro = new ResizeObserver(settle);
    ro.observe(root.current);
    return () => ro.disconnect();
  }, [settle]);

  // Show a picture: it trades places with the one in the viewer.
  const show = useCallback(
    (target: number) => {
      if (count === 0) return;
      const to = ((target % count) + count) % count;
      if (to === active || busy.current) return;
      setView((v) => ({ active: to, slots: v.slots.map((s) => (s === to ? v.active : s)) }));
    },
    [active, count]
  );

  // The swap: the old picture flies into the slot the chosen one left, the chosen one into the viewer, on top.
  useEffect(() => {
    if (!root.current || placed.current.active === view.active) return;
    const from = placed.current.active;
    placed.current = view;
    const fs = frames();
    if (prefersReducedMotion()) {
      queueMicrotask(() => setLabel(view.active));
      settle();
      return;
    }
    const fromTarget = placeOf(from, view);
    const activeTarget = placeOf(view.active, view);
    const fromFrame = fs[from];
    const activeFrame = fs[view.active];
    if (!fromTarget || !activeTarget || !fromFrame || !activeFrame) return;

    busy.current = true;
    gsap.set(activeFrame, { zIndex: 3 });
    gsap.set(fromFrame, { zIndex: 2 });
    Flip.fit(fromFrame, fromTarget, { scale: false, duration, ease: 'power3.inOut' });
    Flip.fit(activeFrame, activeTarget, {
      scale: false,
      duration,
      ease: 'power3.inOut',
      onComplete: () => {
        busy.current = false;
        gsap.set(fs, { zIndex: 1 });
      },
    });
    const lines = caption.current ? Array.from(caption.current.children) : [];
    words.current?.kill();
    words.current = gsap
      .timeline()
      .to(lines, { yPercent: -50, opacity: 0, duration: 0.25, ease: 'power2.in', stagger: 0.03 })
      .add(() => setLabel(view.active))
      .fromTo(
        lines,
        { yPercent: 60, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.06,
          immediateRender: false,
        },
        '+=0.15'
      );
  }, [view, duration, settle]);

  // Autoplay: the ring fills over the interval, then the next picture comes in.
  const timer = useRef<gsap.core.Tween | null>(null);
  const paused = useRef({ hover: false, away: false });
  const started = useRef(false);
  useGSAP(
    () => {
      if (!ring.current) return;
      if (!interval || prefersReducedMotion()) {
        gsap.set(ring.current, { strokeDashoffset: RING });
        return;
      }
      timer.current = gsap.fromTo(
        ring.current,
        { strokeDashoffset: RING },
        {
          strokeDashoffset: 0,
          duration: interval,
          ease: 'none',
          delay: started.current ? duration * 0.6 : 0,
          onComplete: () => show(active + 1),
        }
      );
      started.current = true;
      if (paused.current.hover || paused.current.away) timer.current.pause();
      return () => {
        timer.current?.kill();
      };
    },
    { dependencies: [active, interval, show], revertOnUpdate: true }
  );

  const hold = () => {
    const p = paused.current;
    if (p.hover || p.away) timer.current?.pause();
    else timer.current?.resume();
  };

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      if (!e) return;
      paused.current.away = !e.isIntersecting;
      hold();
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // A hovered thumbnail's picture eases in a touch.
  const nudge = (slot: number, on: boolean) => {
    const targetIdx = slots[slot];
    if (targetIdx === undefined) return;
    const img = frames()[targetIdx]?.firstElementChild;
    if (img) gsap.to(img, { scale: on ? 1.06 : 1, duration: 0.7, ease: 'power3.out' });
  };

  const it = items[label] ?? items[0];
  const pad = (v: number) => String(v).padStart(2, '0');
  const ctrl =
    'px-3 py-1.5 rounded-lg bg-[#34d399] text-[#052e16] font-semibold transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer';

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Disaster field photo gallery"
      onPointerEnter={() => ((paused.current.hover = true), hold())}
      onPointerLeave={() => ((paused.current.hover = false), hold())}
      onFocus={() => ((paused.current.hover = true), hold())}
      onBlur={() => ((paused.current.hover = false), hold())}
      className={`relative grid gap-3 lg:grid-cols-[minmax(0,1fr)_calc(56svh_*_0.725_+_1.2vw)] lg:gap-0 ${className}`}
    >
      {/* Main Viewer */}
      <div
        data-viewer
        className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-emerald-100 sm:aspect-[4/3] lg:aspect-auto lg:h-[56svh]"
      >
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end bg-[linear-gradient(to_top,rgb(0_0_0/0.65),rgb(0_0_0/0)_50%)] p-[clamp(16px,2vw,28px)] text-white">
          <div className="flex items-end justify-between gap-6">
            <div ref={caption} className="min-w-0 overflow-hidden">
              <p className="text-[clamp(1.35rem,2.2vw,2.1rem)] leading-[1.08] font-semibold tracking-[-0.02em]">
                {it?.title ?? ''}
              </p>
              {it?.note && <p className="mt-1.5 text-[13px] leading-5 text-white/85">{it.note}</p>}
            </div>
            <div className="pointer-events-auto flex shrink-0 items-center gap-3 text-[13px] leading-5">
              <button
                type="button"
                onClick={() => show(active - 1)}
                className={`${ctrl} lg:hidden`}
              >
                Prev
              </button>
              <div className="relative grid size-11 place-items-center">
                <svg
                  viewBox="0 0 36 36"
                  className="absolute inset-0 size-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.3"
                    strokeWidth="1.5"
                  />
                  <circle
                    ref={ring}
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={RING}
                    strokeDashoffset={RING}
                  />
                </svg>
                <span className="text-[12px] font-mono tabular-nums" aria-hidden="true">
                  {pad(active + 1)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => show(active + 1)}
                className={`${ctrl} lg:hidden`}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Prev/Next controls + 4 Thumbnail Slots */}
      <div className="lg:flex lg:h-[56svh]">
        <div className="hidden flex-1 items-end justify-center gap-3 pb-2 text-[13px] leading-5 lg:flex">
          <button
            type="button"
            onClick={() => show(active - 1)}
            className="px-3 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-950 font-semibold hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => show(active + 1)}
            className="px-3 py-2 rounded-xl bg-[#34d399] text-[#052e16] font-bold hover:bg-[#10b981] transition-colors cursor-pointer"
          >
            Next
          </button>
        </div>
        <ul className="grid grid-cols-4 gap-2 lg:h-full lg:w-[calc((56svh_-_2.4vw)/4*4/3*1.1)] lg:shrink-0 lg:grid-cols-1 lg:grid-rows-4 lg:gap-[0.8vw]">
          {slots.map((i, k) => (
            <li key={k} className="lg:min-h-0">
              <button
                type="button"
                data-slot={k}
                onClick={() => show(i)}
                onPointerEnter={() => nudge(k, true)}
                onPointerLeave={() => nudge(k, false)}
                aria-label={`Show ${items[i]?.title ?? 'slide'}`}
                className="relative block aspect-square w-full rounded-xl overflow-hidden bg-emerald-100 outline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-600 cursor-pointer lg:aspect-auto lg:h-full"
              />
            </li>
          ))}
        </ul>
      </div>

      {/* Floating Flip frames */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {items.map((t, i) => (
          <div
            key={t.src + i}
            data-frame
            className="absolute top-0 left-0 z-[1] overflow-hidden rounded-xl"
          >
            <img
              src={t.src}
              alt=""
              width={1080}
              height={720}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          </div>
        ))}
      </div>

      {/* Screen reader live announcement */}
      <p className="sr-only" aria-live="polite">
        {items[active]?.title}, {active + 1} of {count}. {items[active]?.alt}
      </p>
    </section>
  );
}

export default FlipGallery;

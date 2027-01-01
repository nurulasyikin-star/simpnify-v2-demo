"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

type PlatformIntroAnimatedHeadlineProps = {
  text: string;
  className?: string;
  /** Drop the default intro sizing/centering so the caller's classes apply. */
  unstyled?: boolean;
  /** Words trail the scroll; off keeps only the colour sweep. */
  drift?: boolean;
  /** Springy float: words get pushed by scroll and bounce back with overshoot. */
  bounce?: boolean;
};

// Spring tuning for `bounce`: underdamped so words overshoot and settle.
const BOUNCE_IMPULSE = 0.0225;
const BOUNCE_STIFFNESS = 0.07;
const BOUNCE_DAMPING = 0.86;
const BOUNCE_MAX_PX = 14;
const BOUNCE_WORD_SPREAD = 0.18;
const BOUNCE_REST = 0.02;

const SCROLL_PULL = 0.07;
const MAX_OFFSET_PX = 36;
const FOLLOW_EASE = 0.032;
const RETURN_EASE = 0.018;
const WORD_LAG = 0.05;
const SCROLL_IDLE_MS = 140;
const COLOR_SWEEP_DURATION_S = 6;

export function PlatformIntroAnimatedHeadline({
  text,
  className,
  unstyled = false,
  drift = true,
  bounce = false,
}: PlatformIntroAnimatedHeadlineProps) {
  const lines = text
    .trim()
    .split("\n")
    .map((line) => line.trim().split(/\s+/).filter(Boolean));
  const words = lines.flat();
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const lastScrollYRef = useRef(0);
  const inViewRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const targetOffsetRef = useRef(0);
  const currentOffsetRef = useRef(0);
  const wordOffsetsRef = useRef<number[]>(words.map(() => 0));
  const scrollingRef = useRef(false);
  const scrollIdleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const rafRef = useRef(0);

  useEffect(() => {
    wordOffsetsRef.current = words.map(() => 0);
  }, [words.length]);

  useEffect(() => {
    const headline = headlineRef.current;
    if (!headline) return;
    const observer = new IntersectionObserver(([entry]) => {
      headline.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(headline);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const headline = headlineRef.current;
    if (!headline || !bounce) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const count = words.length;
    const pos = new Array<number>(count).fill(0);
    const vel = new Array<number>(count).fill(0);
    let inView = false;
    let running = false;
    let raf = 0;
    let lastY = window.scrollY;

    const tick = () => {
      let moving = false;
      for (let i = 0; i < count; i += 1) {
        // Later words are a touch softer, so the line ripples instead of moving as a block.
        const k = BOUNCE_STIFFNESS / (1 + i * BOUNCE_WORD_SPREAD * 0.5);
        vel[i] = (vel[i] - pos[i] * k) * BOUNCE_DAMPING;
        pos[i] = Math.max(-BOUNCE_MAX_PX, Math.min(BOUNCE_MAX_PX, pos[i] + vel[i]));
        if (Math.abs(pos[i]) > BOUNCE_REST || Math.abs(vel[i]) > BOUNCE_REST) {
          moving = true;
        }
        const el = wordRefs.current[i];
        if (el) el.style.transform = `translate3d(0, ${pos[i].toFixed(2)}px, 0)`;
      }
      if (moving) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
        wordRefs.current.forEach((el) => {
          if (el) el.style.transform = "";
        });
      }
    };

    const kick = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    observer.observe(headline);

    const onScroll = () => {
      const y = window.scrollY;
      const delta = Math.max(-120, Math.min(120, y - lastY));
      lastY = y;
      if (!inView || delta === 0) return;
      // Text lags the page: scrolling down pushes words down, then they spring back up.
      for (let i = 0; i < count; i += 1) {
        vel[i] += delta * BOUNCE_IMPULSE * (1 + i * BOUNCE_WORD_SPREAD);
      }
      kick();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [bounce, words.length]);

  useEffect(() => {
    const headline = headlineRef.current;
    if (!headline || !drift || bounce) return;

    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    lastScrollYRef.current = window.scrollY;

    const clampOffset = (value: number) =>
      Math.max(-MAX_OFFSET_PX, Math.min(MAX_OFFSET_PX, value));

    const applyTransforms = () => {
      wordRefs.current.forEach((el, index) => {
        if (!el) return;
        const offset = wordOffsetsRef.current[index] ?? 0;
        el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      });
    };

    const tick = () => {
      const target = targetOffsetRef.current;
      const current = currentOffsetRef.current;
      const ease = scrollingRef.current ? FOLLOW_EASE : RETURN_EASE;
      const next = current + (target - current) * ease;
      currentOffsetRef.current = next;

      for (let index = 0; index < words.length; index += 1) {
        const previous = wordOffsetsRef.current[index] ?? next;
        const desired = next * (1 + index * WORD_LAG);
        wordOffsetsRef.current[index] = previous + (desired - previous) * ease;
      }

      if (!scrollingRef.current && Math.abs(target) > 0.05) {
        targetOffsetRef.current += (0 - target) * RETURN_EASE;
      }

      if (
        !scrollingRef.current &&
        Math.abs(targetOffsetRef.current) < 0.05 &&
        Math.abs(currentOffsetRef.current) < 0.05
      ) {
        targetOffsetRef.current = 0;
        currentOffsetRef.current = 0;
        wordOffsetsRef.current = words.map(() => 0);
        applyTransforms();
        rafRef.current = 0;
        return;
      }

      applyTransforms();
      rafRef.current = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) {
          targetOffsetRef.current = 0;
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(headline);

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;

      if (reducedMotionRef.current || !inViewRef.current) return;
      if (delta === 0) return;

      scrollingRef.current = true;
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
      targetOffsetRef.current = clampOffset(
        targetOffsetRef.current + delta * SCROLL_PULL,
      );

      if (scrollIdleTimerRef.current) {
        clearTimeout(scrollIdleTimerRef.current);
      }
      scrollIdleTimerRef.current = setTimeout(() => {
        scrollingRef.current = false;
      }, SCROLL_IDLE_MS);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (scrollIdleTimerRef.current) {
        clearTimeout(scrollIdleTimerRef.current);
      }
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [words.length, drift, bounce]);

  return (
    <h2
      ref={headlineRef}
      className={cn(
        unstyled
          ? "text-white"
          : "platform-intro-headline w-full max-w-none text-center font-semibold text-white",
        className,
      )}
      aria-label={text.replace(/\s+/g, " ")}
    >
      {lines.map((lineWords, lineIndex) => {
        const offset = lines
          .slice(0, lineIndex)
          .reduce((sum, l) => sum + l.length, 0);
        const rendered = lineWords.map((word, i) => {
          const index = offset + i;
          return (
            <span
              key={`${word}-${index}`}
              ref={(el) => {
                wordRefs.current[index] = el;
              }}
              className="platform-intro-headline-word platform-intro-headline-word--highlight mr-[0.28em] inline-block last:mr-0"
              style={{
                animationDelay: `${(index / words.length) * COLOR_SWEEP_DURATION_S}s`,
              }}
            >
              {word}
            </span>
          );
        });
        return lines.length > 1 ? (
          <span key={lineIndex} className="block">
            {rendered}
          </span>
        ) : (
          rendered
        );
      })}
    </h2>
  );
}

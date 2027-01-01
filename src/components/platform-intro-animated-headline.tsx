"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

type PlatformIntroAnimatedHeadlineProps = {
  text: string;
  className?: string;
  /** Drop the default intro sizing/centering so the caller's classes apply. */
  unstyled?: boolean;
};

const COLOR_SWEEP_DURATION_S = 6;

export function PlatformIntroAnimatedHeadline({
  text,
  className,
  unstyled = false,
}: PlatformIntroAnimatedHeadlineProps) {
  const lines = text
    .trim()
    .split("\n")
    .map((line) => line.trim().split(/\s+/).filter(Boolean));
  const words = lines.flat();
  const headlineRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const headline = headlineRef.current;
    if (!headline) return;
    const observer = new IntersectionObserver(([entry]) => {
      headline.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(headline);
    return () => observer.disconnect();
  }, []);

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
          <span key={lineIndex} className="block max-lg:inline max-lg:mr-[0.28em] max-lg:last:mr-0">
            {rendered}
          </span>
        ) : (
          rendered
        );
      })}
    </h2>
  );
}

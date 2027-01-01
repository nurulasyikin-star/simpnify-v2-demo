"use client";

import { useEffect, type RefObject } from "react";

// A manual pause must survive scrolling out of view or switching tabs.
export const USER_PAUSED_ATTR = "data-user-paused";

export function useVisiblePlayback(ref: RefObject<HTMLVideoElement | null>, loaded = true, active = true) {
  useEffect(() => {
    const video = ref.current;
    if (!loaded || !video) return;
    if (!active) {
      video.pause();
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer = 0;
    const cancelStart = () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", scheduleStart);
    };
    const start = () => {
      cancelStart();
      if (video.paused && !video.hasAttribute(USER_PAUSED_ATTR)) {
        video.play().catch(() => {});
      }
    };
    function scheduleStart() {
      window.clearTimeout(timer);
      timer = window.setTimeout(start, 120);
    }
    const sync = () => {
      cancelStart();
      if (!visible || document.hidden || reduced.matches) {
        video.pause();
      } else if (video.paused && !video.hasAttribute(USER_PAUSED_ATTR)) {
        // Keep the poster while scrolling past a film. Start the hero immediately.
        if (video.preload === "none") {
          window.addEventListener("scroll", scheduleStart, { passive: true });
          scheduleStart();
        } else {
          start();
        }
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.25;
      sync();
    }, { threshold: 0.25 });
    observer.observe(video);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelStart();
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [ref, loaded, active]);
}

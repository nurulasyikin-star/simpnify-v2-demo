"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Pause, Play } from "lucide-react";

import {
  MediaDetailsTabs,
  type MediaDetails,
} from "@/components/media-details-tabs";
import { cn } from "@/lib/utils";

/**
 * Beats of SOS-response-demo-refined.mp4 (89.3s). Starts are the seconds where
 * the film's own step captions change, so the page and the film tell the
 * same story.
 */
const CHAPTERS = [
  {
    start: 0,
    where: "On site",
    title: "An officer raises SOS",
    body: "One press shares live location and a message with the control room.",
  },
  {
    start: 10,
    where: "Control room",
    title: "The alert lands instantly",
    body: "The supervisor reviews the location and dispatches the nearest responder.",
  },
  {
    start: 27,
    where: "Live sync",
    title: "Every step of the response, live",
    body: "Accepted, en route, arrived, report filed. The console updates as the responder moves.",
  },
  {
    start: 61,
    where: "Report",
    title: "Evidence comes back with the report",
    body: "GPS, photo, outcome and timeline in one responder report, ready to print.",
  },
  {
    start: 73,
    where: "All clear",
    title: "Case closed, phone back to ready",
    body: "Closing the case dismisses the officer's SOS automatically. Nothing left to do on site.",
  },
] as const;

const FALLBACK_DURATION = 89.3;

function chapterAt(time: number) {
  let index = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (time >= CHAPTERS[i].start) index = i;
  }
  return index;
}

const FRAME_CLASS =
  "relative aspect-video overflow-hidden rounded-[10px] bg-[#0b0b0b] shadow-[0_0_28px_rgba(61,184,207,0.45),0_12px_40px_rgba(0,0,0,0.6)]";

function FilmFrame({
  details,
  footer,
  children,
}: {
  details?: MediaDetails;
  footer: ReactNode;
  children: ReactNode;
}) {
  if (!details) {
    return (
      <>
        <div className={FRAME_CLASS}>{children}</div>
        {footer}
      </>
    );
  }
  return (
    <MediaDetailsTabs
      details={details}
      frameClassName={FRAME_CLASS}
      videoFooter={footer}
    >
      {children}
    </MediaDetailsTabs>
  );
}

export function SosStory({
  id,
  heading,
  src,
  poster,
  details,
}: {
  id?: string;
  heading: ReactNode;
  src: string;
  poster?: string;
  /** Adds a VIDEO / DETAILS toggle above the film. */
  details?: MediaDetails;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const railRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const userPaused = useRef(false);
  const activeRef = useRef(0);

  // Load the 60MB film only when the section is near the viewport.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setShouldLoad(true);
        observer.disconnect();
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Play while on screen, unless the visitor paused it themselves.
  useEffect(() => {
    if (!shouldLoad) return;
    const node = videoRef.current;
    if (!node) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) userPaused.current = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting && !userPaused.current)
          node.play()?.catch(() => {});
        else node.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoad]);

  // Drive the progress bars from the playhead without re-rendering each frame.
  useEffect(() => {
    if (!shouldLoad) return;
    const node = videoRef.current;
    if (!node) return;
    let frame = 0;

    const paint = () => {
      const duration =
        Number.isFinite(node.duration) && node.duration > 0
          ? node.duration
          : FALLBACK_DURATION;
      const t = node.currentTime;
      const current = chapterAt(t);
      CHAPTERS.forEach((chapter, i) => {
        const end = CHAPTERS[i + 1]?.start ?? duration;
        const p =
          i < current
            ? 1
            : i > current
              ? 0
              : (t - chapter.start) / (end - chapter.start);
        const scale = `scaleX(${Math.min(1, Math.max(0, p))})`;
        const rail = railRefs.current[i];
        if (rail) rail.style.transform = scale;
      });
      if (current !== activeRef.current) {
        activeRef.current = current;
        setActive(current);
      }
    };

    const loop = () => {
      paint();
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
      setPaused(false);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      paint();
      setPaused(true);
    };

    node.addEventListener("play", start);
    node.addEventListener("pause", stop);
    node.addEventListener("seeked", paint);
    if (!node.paused) start();
    else paint();
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener("play", start);
      node.removeEventListener("pause", stop);
      node.removeEventListener("seeked", paint);
    };
  }, [shouldLoad]);

  const jumpTo = useCallback((index: number) => {
    const node = videoRef.current;
    activeRef.current = index;
    setActive(index);
    if (!node) return;
    node.currentTime = CHAPTERS[index].start + 0.05;
    userPaused.current = false;
    node.play()?.catch(() => {});
  }, []);

  const togglePlay = useCallback(() => {
    const node = videoRef.current;
    if (!node) return;
    if (node.paused) {
      userPaused.current = false;
      node.play()?.catch(() => {});
    } else {
      userPaused.current = true;
      node.pause();
    }
  }, []);

  const chapter = CHAPTERS[active];

  const footer = (
    <>
      {/* Segmented timeline, one segment per chapter, scaled to its length. */}
      <div
        className="mt-4 flex gap-1.5"
        role="group"
        aria-label="Film chapters"
      >
        {CHAPTERS.map((c, i) => {
          const end = CHAPTERS[i + 1]?.start ?? FALLBACK_DURATION;
          return (
            <button
              key={c.where}
              type="button"
              onClick={() => jumpTo(i)}
              aria-label={`Jump to ${c.where}`}
              style={{ flexGrow: end - c.start }}
              className="group basis-0 py-2 text-left"
            >
              <span className="block h-[3px] overflow-hidden rounded-full bg-white/12 transition-colors group-hover:bg-white/25">
                <span
                  ref={(el) => {
                    railRefs.current[i] = el;
                  }}
                  className={cn(
                    "block h-full origin-left rounded-full",
                    i === CHAPTERS.length - 1
                      ? "bg-emerald-400"
                      : "bg-secondary",
                  )}
                  style={{ transform: "scaleX(0)" }}
                />
              </span>
              <span
                className={cn(
                  "mt-2 hidden truncate text-[10px] font-medium uppercase tracking-[0.18em] transition-colors sm:block",
                  i === active
                    ? "text-white"
                    : "text-white/35 group-hover:text-white/60",
                )}
              >
                {c.where}
              </span>
            </button>
          );
        })}
      </div>

      {/* Chapters: mobile caption for the active step */}
      <div className="mt-6 lg:hidden" aria-live="polite">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-secondary">
          {String(active + 1).padStart(2, "0")} · {chapter.where}
        </p>
        <p className="mt-2 text-lg font-medium leading-snug text-white">
          {chapter.title}
        </p>
        <p className="mt-1.5 text-sm leading-6 text-white/55">{chapter.body}</p>
      </div>
    </>
  );

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-label="SOS in the field"
      className="scroll-mt-20 bg-black px-6 py-16 md:px-16 md:py-24 lg:px-24"
    >
      <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-[minmax(260px,0.7fr)_minmax(0,1.3fr)] lg:gap-16">
        <div className="flex flex-col">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-secondary">
            Use case · Emergency response
          </p>
          <div className="mt-4">{heading}</div>
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/55">
            One incident, from the first press of SOS to all clear. Follow it on
            site and in the control room, or jump to any step.
          </p>
        </div>

        <div className="lg:pt-6">
          <FilmFrame details={details} footer={footer}>
            {shouldLoad ? (
              <video
                ref={videoRef}
                src={src}
                poster={poster}
                muted
                loop
                playsInline
                preload="metadata"
                aria-label="Animated walkthrough of an SOS incident from alert to all clear"
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : null}
            <button
              type="button"
              onClick={togglePlay}
              aria-label={paused ? "Play film" : "Pause film"}
              className="absolute right-3 top-3 grid size-9 place-items-center rounded-full border border-white/15 bg-black/55 text-white/80 backdrop-blur transition hover:bg-black/75 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
            >
              {paused ? (
                <Play className="size-4" />
              ) : (
                <Pause className="size-4" />
              )}
            </button>
          </FilmFrame>
        </div>
      </div>
    </section>
  );
}

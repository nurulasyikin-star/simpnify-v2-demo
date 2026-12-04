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
  USER_PAUSED_ATTR,
  type MediaDetails,
} from "@/components/media-details-tabs";

const FRAME_CLASS =
  "relative aspect-video overflow-hidden rounded-[10px] bg-[#0b0b0b] shadow-[0_0_28px_rgba(61,184,207,0.45),0_12px_40px_rgba(0,0,0,0.6)]";

function FilmFrame({
  details,
  children,
}: {
  details?: MediaDetails;
  children: ReactNode;
}) {
  if (!details) return <div className={FRAME_CLASS}>{children}</div>;
  return (
    <MediaDetailsTabs details={details} frameClassName={FRAME_CLASS}>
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
  const [shouldLoad, setShouldLoad] = useState(false);
  const [paused, setPaused] = useState(false);
  const userPaused = useRef(false);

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
        if (
          entry.isIntersecting &&
          !userPaused.current &&
          !node.hasAttribute(USER_PAUSED_ATTR)
        )
          node.play()?.catch(() => {});
        else node.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoad]);

  // Keep the play/pause icon in step with the film.
  useEffect(() => {
    if (!shouldLoad) return;
    const node = videoRef.current;
    if (!node) return;
    const onPlay = () => setPaused(false);
    const onPause = () => setPaused(true);
    node.addEventListener("play", onPlay);
    node.addEventListener("pause", onPause);
    return () => {
      node.removeEventListener("play", onPlay);
      node.removeEventListener("pause", onPause);
    };
  }, [shouldLoad]);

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

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-label="SOS in the field"
      className="scroll-mt-20 bg-black px-6 py-16 md:px-16 md:py-24 lg:px-24"
    >
      <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-[minmax(260px,0.55fr)_minmax(0,1.45fr)] lg:gap-16">
        <div className="flex flex-col">
          {heading}
        </div>

        <div>
          <FilmFrame details={details}>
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
            {/* With details, the tab row carries play/pause and seek instead. */}
            {details ? null : (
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
            )}
          </FilmFrame>
        </div>
      </div>
    </section>
  );
}

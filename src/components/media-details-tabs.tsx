"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Pause, Play } from "lucide-react";

import { cn } from "@/lib/utils";

import { USER_PAUSED_ATTR } from "@/components/use-visible-playback";

export const VideoTabActive = createContext(true);

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * Play/pause and a scrub bar for the first <video> inside `panelRef`. The video
 * may mount late (lazy loaded), so it is picked up whenever the panel changes.
 */
function FilmControls({
  panelRef,
  disabled,
}: {
  panelRef: React.RefObject<HTMLDivElement | null>;
  disabled?: boolean;
}) {
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const [paused, setPaused] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const find = () => setVideo(panel.querySelector("video"));
    find();
    const observer = new MutationObserver(find);
    observer.observe(panel, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [panelRef]);

  useEffect(() => {
    if (!video) return;
    const sync = () => {
      setPaused(video.paused);
      setTime(video.currentTime);
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    };
    sync();
    const events = ["play", "pause", "timeupdate", "loadedmetadata", "durationchange", "seeked"];
    events.forEach((e) => video.addEventListener(e, sync));
    return () => events.forEach((e) => video.removeEventListener(e, sync));
  }, [video]);

  const toggle = useCallback(() => {
    if (!video) return;
    if (video.paused) {
      video.removeAttribute(USER_PAUSED_ATTR);
      video.play()?.catch(() => {});
    } else {
      video.setAttribute(USER_PAUSED_ATTR, "true");
      video.pause();
    }
  }, [video]);

  const seek = useCallback(
    (value: number) => {
      const node = panelRef.current?.querySelector("video");
      if (!node) return;
      node.currentTime = value;
      setTime(value);
    },
    [panelRef],
  );

  const inactive = disabled || !video;
  const progress = duration ? (time / duration) * 100 : 0;

  if (!video) return null;

  return (
    <div
      className={cn(
        // Overlaid on the film's bottom edge: shown while paused, on hover or
        // keyboard focus, and always on touch screens (no hover there).
        "absolute inset-x-0 bottom-0 z-10 flex items-center gap-2.5 bg-gradient-to-t from-black/80 via-black/50 to-transparent px-3 pb-3 pt-8 transition-opacity duration-200 group-hover/film:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100",
        paused ? "opacity-100" : "opacity-0",
        inactive && "pointer-events-none",
      )}
    >
      <button
        type="button"
        onClick={toggle}
        disabled={inactive}
        aria-label={paused ? "Play film" : "Pause film"}
        className="grid size-8 max-lg:size-11 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#5ed4e8] to-[#1f7f93] text-[#041014] shadow-[0_0_14px_rgba(61,184,207,0.45),inset_0_1px_0_rgba(255,255,255,0.55)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      >
        {paused ? (
          <Play className="size-3.5 translate-x-px fill-current" />
        ) : (
          <Pause className="size-3.5 fill-current" />
        )}
      </button>
      <input
        type="range"
        min={0}
        max={duration || 0}
        step={0.1}
        value={Math.min(time, duration || 0)}
        disabled={inactive || !duration}
        onChange={(e) => seek(Number(e.currentTarget.value))}
        aria-label="Seek film"
        aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
        className="h-1 max-lg:h-11 max-lg:bg-[length:100%_4px] max-lg:bg-center max-lg:bg-no-repeat min-w-0 flex-1 cursor-pointer appearance-none rounded-full accent-[#5ed4e8] [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#5ed4e8] [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#5ed4e8] [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(94,212,232,0.8)]"
        style={{
          backgroundImage: `linear-gradient(to right, #5ed4e8 ${progress}%, rgba(255,255,255,0.18) ${progress}%)`,
        }}
      />
      <span className="shrink-0 font-mono text-[11px] tabular-nums text-white/80">
        {formatTime(time)} / {formatTime(duration)}
      </span>
    </div>
  );
}

export type MediaDetails = {
  title: string;
  /** The film as a short flow of steps; `where` tags the screen it happens on. */
  steps: readonly { where: string; text: string }[];
  points?: readonly { label: string; text: string }[];
};

type Tab = "video" | "details";

/**
 * VIDEO / DETAILS pill above a media frame. DETAILS lays a written summary of
 * the film over the same frame, so the layout never jumps and the film keeps
 * its place when the visitor switches back.
 */
export function MediaDetailsTabs({
  details,
  className,
  frameClassName,
  videoFooter,
  children,
}: {
  details: MediaDetails;
  className?: string;
  /** Classes for the media frame (size, radius, shadow). */
  frameClassName?: string;
  /** Shown below the frame on the VIDEO tab only (e.g. chapter timeline). */
  videoFooter?: ReactNode;
  children: ReactNode;
}) {
  const [tab, setTab] = useState<Tab>("video");
  const baseId = useId();
  const videoPanelRef = useRef<HTMLDivElement>(null);
  const tabs: { key: Tab; label: string }[] = [
    { key: "video", label: "Video" },
    { key: "details", label: "Details" },
  ];

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label="Show film or details"
        className="mb-4 inline-flex items-center gap-0.5 rounded-full bg-white/[0.06] p-1 text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-md"
      >
        {tabs.map((t) => {
          const selected = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`${baseId}-${t.key}-tab`}
              aria-selected={selected}
              aria-controls={`${baseId}-${t.key}`}
              onClick={() => setTab(t.key)}
              className={cn(
                "rounded-full px-3.5 py-1.5 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary max-lg:min-h-11 max-lg:px-5",
                selected
                  ? "bg-gradient-to-b from-[#5ed4e8] to-[#1f7f93] font-semibold text-[#041014] shadow-[0_0_18px_rgba(61,184,207,0.55),inset_0_1px_0_rgba(255,255,255,0.55)]"
                  : "text-white/75 hover:bg-white/10 hover:text-white",
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className={cn("relative", frameClassName, tab === "details" && "max-lg:aspect-auto")}>
        <div
          ref={videoPanelRef}
          id={`${baseId}-video`}
          role="tabpanel"
          aria-labelledby={`${baseId}-video-tab`}
          aria-hidden={tab !== "video"}
          inert={tab !== "video"}
          className={cn(
            "group/film absolute inset-0 transition-opacity duration-300",
            tab === "video" ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <VideoTabActive.Provider value={tab === "video"}>
            {children}
          </VideoTabActive.Provider>
          <FilmControls panelRef={videoPanelRef} disabled={tab !== "video"} />
        </div>

        <div
          id={`${baseId}-details`}
          role="tabpanel"
          aria-labelledby={`${baseId}-details-tab`}
          aria-hidden={tab !== "details"}
          inert={tab !== "details"}
          className={cn(
            "absolute inset-0 overflow-y-auto bg-[#1d2125] p-6 transition-opacity duration-300 md:p-10",
            tab === "details" ? "opacity-100 max-lg:static max-lg:overflow-visible max-lg:p-4" : "pointer-events-none opacity-0",
          )}
        >
          <h3 className="text-lg font-medium leading-snug text-white md:text-xl">
            {details.title}
          </h3>
          <div className="mt-5 grid gap-6 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-8">
            <ol className="relative space-y-3">
              {/* Connector line running through the step numbers. */}
              <span
                aria-hidden
                className="absolute bottom-3 left-[11px] top-3 w-px bg-gradient-to-b from-secondary/60 to-secondary/10"
              />
              {details.steps.map((step, i) => (
                <li key={i} className="relative flex items-start gap-3">
                  <span className="relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#0e2a31] text-[11px] font-semibold text-secondary ring-1 ring-secondary/60">
                    {i + 1}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <span className="mr-2 inline-block rounded bg-white/[0.07] px-1.5 py-0.5 align-middle text-[10px] font-medium uppercase tracking-[0.14em] text-white/55">
                      {step.where}
                    </span>
                    <span className="align-middle text-sm leading-6 text-white/80">
                      {step.text}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
            {details.points?.length ? (
              <dl className="grid content-start gap-3">
                {details.points.map((point) => (
                  <div
                    key={point.label}
                    className="rounded-lg border border-secondary/25 bg-secondary/[0.06] px-4 py-3"
                  >
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-secondary">
                      {point.label}
                    </dt>
                    <dd className="mt-1 text-sm leading-5 text-white/75">{point.text}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
      </div>

      {/* Kept mounted (just hidden) so refs inside stay live while on DETAILS. */}
      {videoFooter ? <div hidden={tab !== "video"}>{videoFooter}</div> : null}
    </div>
  );
}

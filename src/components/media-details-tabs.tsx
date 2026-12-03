"use client";

import { useId, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export type MediaDetails = {
  title: string;
  body: string;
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
                "rounded-full px-3.5 py-1.5 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary",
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

      <div className={cn("relative", frameClassName)}>
        <div
          id={`${baseId}-video`}
          role="tabpanel"
          aria-labelledby={`${baseId}-video-tab`}
          aria-hidden={tab !== "video"}
          className={cn(
            "absolute inset-0 transition-opacity duration-300",
            tab === "video" ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          {children}
        </div>

        <div
          id={`${baseId}-details`}
          role="tabpanel"
          aria-labelledby={`${baseId}-details-tab`}
          aria-hidden={tab !== "details"}
          className={cn(
            "absolute inset-0 overflow-y-auto bg-[#1d2125] p-6 transition-opacity duration-300 md:p-10",
            tab === "details" ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <h3 className="text-xl font-medium leading-snug text-white md:text-2xl">
            {details.title}
          </h3>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-white/55 md:text-base md:leading-7">
            {details.body}
          </p>
          {details.points?.length ? (
            <dl className="mt-6 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
              {details.points.map((point) => (
                <div key={point.label}>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.2em] text-secondary">
                    {point.label}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-6 text-white/70">
                    {point.text}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>

      {/* Kept mounted (just hidden) so refs inside stay live while on DETAILS. */}
      {videoFooter ? <div hidden={tab !== "video"}>{videoFooter}</div> : null}
    </div>
  );
}

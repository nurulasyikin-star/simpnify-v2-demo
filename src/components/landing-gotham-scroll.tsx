"use client";

import {
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { Binoculars, Cpu, Layers, Maximize2, Menu, X, Zap } from "lucide-react";

import { EMAIL, OFFICES, toTelHref } from "@/components/contact-offices";
import {
  MediaDetailsTabs,
  VideoTabActive,
  type MediaDetails,
} from "@/components/media-details-tabs";
import { useVisiblePlayback } from "@/components/use-visible-playback";
import { PlatformImage } from "@/components/platform-image";
import {
  COMPANY_STATS_BAND_SURFACE_CLASS,
  PlatformStatBar,
} from "@/components/platform/stat-bar";
import { PlatformIntroAnimatedHeadline as Headline } from "@/components/platform-intro-animated-headline";
import { primaryNav } from "@/config/site-nav";
import { COMPANY_STATS, PLATFORM_INTRO } from "@/lib/platform";
import { publicAsset } from "@/lib/site-path";
import { cn } from "@/lib/utils";

const MEDIA = {
  cameras: publicAsset("/platform/landing-story/operator-map-radar-loop-3-drones.mp4"),
  camerasPoster: publicAsset("/platform/landing-story/operator-map-radar-loop-3-drones-poster.jpg"),
  floor: publicAsset("/platform/digital-twin/asset-location-overview.mp4"),
  floorPoster: publicAsset("/platform/digital-twin/asset-location-overview-poster.jpg"),
  radar: publicAsset("/platform/radar/Radar-PTZ-Automatic-Handover.mp4"),
  radarPoster: publicAsset("/platform/radar/Radar-PTZ-Automatic-Handover-poster.jpg"),
  patrol: publicAsset("/platform/patrol/one-patrol-three-checkpoints-nfc.mp4"),
  patrolPoster: publicAsset("/platform/patrol/one-patrol-three-checkpoints-nfc-poster.jpg"),
  sos: publicAsset("/platform/scenarios/SOS-response-demo-refined.mp4"),
  sosPoster: publicAsset("/platform/scenarios/SOS-response-demo-refined-poster.jpg"),
  perimeter: publicAsset("/platform/perimeter-intrusion/Perimeter Intrusion Response - Story (2).mp4"),
  perimeterPoster: publicAsset("/platform/perimeter-intrusion/Perimeter Intrusion Response - Story-poster.jpg"),
  fire: publicAsset("/platform/fire/FIRE_AI_edited_v6.mp4"),
  firePoster: publicAsset("/platform/fire/fire-preview.jpg"),
  workflow: publicAsset("/platform/workflow/Dynamic-Workflow-Engine-Final.mp4"),
  workflowPoster: publicAsset("/platform/landing-story/dynamic-workflow-engine.jpg"),
  mobile: publicAsset("/platform/landing-story/mobile-perimeter-response.mp4"),
  mobilePoster: publicAsset("/platform/landing-story/mobile-perimeter-response.jpg"),
  aura: publicAsset("/platform/aura/AURA.mp4"),
  auraPoster: publicAsset("/platform/aura/AURA-poster.jpg"),
};

/** Workflow summaries for the use case Details tabs. */
const FILM_DETAILS = {
  radar: {
    title: "From radar detection to operator review",
    steps: [
      { where: "Control Room", text: "Review a new radar track on the site map" },
      { where: "Control Room", text: "Follow its movement relative to the monitored area" },
      { where: "Control Room", text: "Check available camera views and decide whether to escalate" },
    ],
    points: [
      { label: "Detect", text: "See where a new radar track appears around the site." },
      { label: "Track", text: "Follow its position and direction on the operational map." },
      { label: "Verify", text: "Review the track alongside available camera coverage." },
    ],
  },
  patrol: {
    title: "One patrol, three checkpoints, every stop proven",
    steps: [
      { where: "Control Room", text: "Supervisor assigns route, officer and time window" },
      { where: "Mobile", text: "Route lands on the officer's phone, short safety brief" },
      { where: "Mobile", text: "Each stop: tap the NFC tag, location verified at each checkpoint" },
      { where: "Control Room", text: "Dashboard ticks each checkpoint verified, live" },
      { where: "Control Room", text: "Patrol marked Completed with every visit time" },
    ],
    points: [
      { label: "Assign", text: "Route, officer and time window sent to mobile in one step." },
      { label: "Verify", text: "NFC tap with location verified at each checkpoint, in order, nothing skipped." },
      { label: "Prove", text: "3 / 3 checkpoints recorded, timestamped and visible live." },
    ],
  },
  sos: {
    title: "From one SOS press to all clear",
    steps: [
      { where: "Mobile", text: "Officer presses SOS once: live location + message sent" },
      { where: "Control Room", text: "Supervisor reviews the scene, dispatches nearest responder" },
      { where: "Mobile", text: "Responder accepts, en route, arrives, all synced live" },
      { where: "Mobile", text: "Report filed with GPS, photo, outcome and timeline" },
      { where: "Control Room", text: "Case closed, officer's SOS cleared automatically" },
    ],
    points: [
      { label: "Alert", text: "One press shares live location and a message with the control room." },
      { label: "Respond", text: "Nearest responder dispatched and tracked step by step, live." },
      { label: "Close", text: "Evidence-backed report and timeline, ready to print." },
    ],
  },
  perimeter: {
    title: "Perimeter breach, verified, responded and closed in 3 minutes",
    steps: [
      { where: "Control Room", text: "Priority 1 Perimeter Breached alarm arrives" },
      { where: "Control Room", text: "Breach located on floor plan + 3D digital twin" },
      { where: "Control Room", text: "Intrusion confirmed on live camera, threat level raised" },
      { where: "Mobile", text: "Nearest officer follows guided response steps: safety, photo, checklist, evidence" },
      { where: "Control Room", text: "Alarm resolved, audited report + tamper-evident audit record filed" },
    ],
    points: [
      { label: "Verify", text: "Breach located on the digital twin and confirmed on live camera." },
      { label: "Respond", text: "Nearest officer dispatched with guided response steps, synced live." },
      { label: "Record", text: "Audited report with a secure, controlled audit history." },
    ],
  },
  fire: {
    title: "AI fire detection, from alarm to incident report",
    steps: [
      { where: "Control Room", text: "AI analytics detect a possible fire and open a high-priority incident" },
      { where: "Control Room", text: "Operator reviews the live camera and confirms the fire" },
      { where: "Control Room", text: "Operator activates the remote fire-suppression system" },
      { where: "Control Room", text: "Operator monitors the live camera until the fire is under control" },
      { where: "Auto", text: "Incident closed with full SOP action history report automatically generated" },
    ],
    points: [
      { label: "Detect", text: "AI flags a possible fire for operator verification." },
      { label: "Act", text: "Remote extinguisher triggered and the fire monitored to control." },
      { label: "Report", text: "SOP action trail and outcome filed automatically." },
    ],
  },
} satisfies Record<string, MediaDetails>;

/** In-page scroll order → header pill to highlight (matches primaryNav hrefs). */
const SCROLL_NAV_SEGMENTS: { id: string; href: string | null }[] = [
  // Hero: no pill is active; the Simpnify logo carries the highlight instead.
  { id: "gate", href: null },
  { id: "scroll-about", href: "/about" },
  { id: "scroll-floor", href: "/demos" },
  { id: "scroll-use-cases", href: "/solutions" },
  { id: "scroll-contact", href: "/contact" },
];

/** Where each pill should scroll on this page. */
const NAV_SCROLL_TARGET: Record<string, string> = {
  "/about": "scroll-about",
  "/demos": "scroll-floor",
  "/solutions": "scroll-use-cases",
  "/contact": "scroll-contact",
};

function pillNavLinkClass(isActive: boolean) {
  return cn(
    "block rounded-full px-3.5 py-1.5 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary",
    isActive
      ? "bg-gradient-to-b from-[#5ed4e8] to-[#1f7f93] font-semibold text-[#041014] shadow-[0_0_18px_rgba(61,184,207,0.55),inset_0_1px_0_rgba(255,255,255,0.55)]"
      : "text-white/75 hover:bg-white/10 hover:text-white",
  );
}

function mobileNavLinkClass(isActive: boolean) {
  return cn(
    "min-h-11 transition hover:text-secondary focus-visible:text-secondary",
    isActive ? "text-secondary" : "text-white/90",
  );
}

function SectionGap() {
  return <div aria-hidden className="hidden bg-black lg:block lg:h-[8vh]" />;
}

const ADVANTAGES = [
  {
    icon: Binoculars,
    title: "Unified Visibility",
    body: "A single view of all people, assets, sites and risks.",
  },
  {
    icon: Cpu,
    title: "Intelligent Monitoring",
    body: "AI-driven detection and situational awareness.",
  },
  {
    icon: Layers,
    title: "Integrated Operations",
    body: "Connects monitoring, patrol, emergency and incident management.",
  },
  {
    icon: Zap,
    title: "Faster Response",
    body: "Turn insights into action with coordinated, real-time response.",
  },
] as const;

function AdvantageSection() {
  return (
    <section id="scroll-advantage" className="relative bg-black">
      <div className="mx-auto max-w-6xl px-6 pb-10 pt-6 md:px-10 md:pb-14">
        <div className="text-center">
          <p className="text-base font-semibold tracking-wide text-secondary md:text-lg">
            Why Simpnify?
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-white md:text-[2.75rem] md:leading-tight">
            The Advantage for Your Organisation
          </h2>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map(({ icon: Icon, title, body }) => (
            <article
              key={title}
              className="relative overflow-hidden rounded-2xl border border-secondary/50 bg-gradient-to-br from-[#0c1a22] to-[#0a1520] shadow-[0_0_40px_-12px_rgba(93,212,232,0.45)]"
            >
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-br from-secondary/10 via-transparent to-transparent"
              />
              <div className="relative flex h-full flex-col px-5 pb-4 pt-5 md:px-6 md:pb-5 md:pt-6">
                <Icon
                  aria-hidden
                  className="size-5 shrink-0 text-secondary"
                  strokeWidth={1.75}
                />
                <h3 className="mt-4 text-lg font-semibold leading-snug text-white md:text-xl">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-platform-muted">{body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden border-y border-white/10 bg-[linear-gradient(180deg,#03141a_0%,#062a33_100%)] px-6 py-10 md:py-12">
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="adv-wave-a" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#22d3ee" stopOpacity="0.45" />
              <stop offset="0.5" stopColor="#22d3ee" stopOpacity="0.05" />
              <stop offset="1" stopColor="#22d3ee" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="adv-wave-b" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#0891b2" stopOpacity="0.35" />
              <stop offset="0.5" stopColor="#0891b2" stopOpacity="0" />
              <stop offset="1" stopColor="#0891b2" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <path
            d="M0 150 C 240 70, 420 90, 620 170 S 1020 260, 1440 120 L1440 240 L0 240 Z"
            fill="url(#adv-wave-b)"
          />
          <path
            d="M0 190 C 260 120, 470 150, 700 205 S 1120 230, 1440 160 L1440 240 L0 240 Z"
            fill="url(#adv-wave-a)"
          />
          <path
            d="M0 140 C 260 60, 460 90, 660 165 S 1060 250, 1440 110"
            fill="none"
            stroke="#67e8f9"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
        </svg>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.55),transparent_65%)]"
        />

        <div className="relative mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-semibold tracking-[-0.02em] text-white md:text-[2.25rem] md:leading-tight">
            Take Control of Your Operational Risks
          </h2>
          <p className="mt-2 text-sm text-white/75">
            Bring your security operations, site intelligence and emergency
            response into one unified platform.
          </p>
        </div>
      </div>
    </section>
  );
}

function LandingPillHeader({
  solid,
  activeHref,
}: {
  /** Over the hero the bar is see-through; once past it, it gets its surface. */
  solid: boolean;
  activeHref: string | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollToSegment = (href: string) => {
    const id = NAV_SCROLL_TARGET[href];
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  const scrollToTop = () => {
    document.getElementById("gate")?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b font-sans text-white transition-colors duration-500",
        solid || mobileOpen
          ? "border-white/5 bg-[var(--platform-surface)]"
          : "border-transparent bg-gradient-to-b from-black/60 to-transparent",
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <button
            type="button"
            onClick={scrollToTop}
            // Hidden over the hero (the big wordmark is already there); fades in
            // once About is reached so it can take the reader back to the top.
            // It keeps its space, so the nav stays on the right.
            className={cn(
              "-ml-2 flex items-center gap-2 rounded-2xl px-2 transition duration-500 hover:opacity-80",
              activeHref === null
                ? "pointer-events-none invisible -translate-y-2 opacity-0"
                : "visible translate-y-0 opacity-100",
            )}
            aria-label="Back to top"
            aria-hidden={activeHref === null ? true : undefined}
            tabIndex={activeHref === null ? -1 : undefined}
          >
            <PlatformImage
              src="/simpnify-mark.png"
              alt=""
              width={54}
              height={54}
              className="h-[54px] w-[54px]"
            />
            <span className="flex flex-col items-end pb-2 leading-none">
              <PlatformImage
                src="/simpnify-wordmark.png"
                alt=""
                width={96}
                height={36}
                className="h-9 w-auto"
              />
              <span className="-mt-1 flex items-center gap-1">
                <span className="text-[12px] font-normal leading-none text-white/80">
                  by
                </span>
                <PlatformImage
                  src="/ventionex-logo.png"
                  alt=""
                  width={58}
                  height={14}
                  className="h-4 w-auto translate-y-[1.5px] mix-blend-screen"
                />
              </span>
            </span>
          </button>

          <nav className="hidden lg:block" aria-label="Global">
            <ul className="flex items-center gap-0.5 rounded-full bg-white/[0.06] p-1 text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-md">
              {primaryNav.map((item) => {
                const inPage = Boolean(NAV_SCROLL_TARGET[item.href]);
                const isActive = activeHref === item.href;

                return (
                  <li key={item.label}>
                    {inPage ? (
                      <button
                        type="button"
                        onClick={() => scrollToSegment(item.href)}
                        className={pillNavLinkClass(isActive)}
                        aria-current={isActive ? "true" : undefined}
                      >
                        {item.label}
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        className={pillNavLinkClass(isActive)}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="landing-mobile-nav"
            onClick={() => setMobileOpen((open) => !open)}
            className="grid size-11 place-items-center rounded-lg bg-white/10 text-white transition hover:bg-secondary/20 lg:hidden"
          >
            <span className="sr-only">
              {mobileOpen ? "Close menu" : "Open menu"}
            </span>
            {mobileOpen ? (
              <X className="size-5" aria-hidden />
            ) : (
              <Menu className="size-5" aria-hidden />
            )}
          </button>
        </div>

        {mobileOpen ? (
          <nav
            id="landing-mobile-nav"
            aria-label="Mobile"
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 pb-3 lg:hidden"
          >
            <ul className="flex flex-col gap-1 pt-2 text-base">
              {primaryNav.map((item) => {
                const inPage = Boolean(NAV_SCROLL_TARGET[item.href]);
                const isActive = activeHref === item.href;

                return (
                  <li key={item.label}>
                    {inPage ? (
                      <button
                        type="button"
                        onClick={() => scrollToSegment(item.href)}
                        className={cn("block w-full text-left", mobileNavLinkClass(isActive))}
                      >
                        {item.label}
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        className={cn("block", mobileNavLinkClass(isActive))}
                        onClick={() => setMobileOpen(false)}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}
      </div>
    </header>
  );
}

function Frame({ src, poster }: { src: string; poster: string }) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setShouldLoad(true);
        observer.disconnect();
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const active = useContext(VideoTabActive);
  useVisiblePlayback(videoRef, shouldLoad, active);

  useEffect(() => {
    const video = videoRef.current;
    if (!shouldLoad || !video) return;
    const syncControls = () => {
      video.controls = document.fullscreenElement === video;
    };
    video.addEventListener("fullscreenchange", syncControls);
    return () => video.removeEventListener("fullscreenchange", syncControls);
  }, [shouldLoad]);

  async function expandVideo() {
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!video) return;
    try {
      if (document.fullscreenEnabled) await video.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else video.controls = true;
    } catch {
      // Leave native playback controls available when fullscreen is blocked.
      video.controls = true;
    }
  }

  return (
    <div ref={sentinelRef} className="absolute inset-0 flex items-center justify-center bg-black">
      {shouldLoad && (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="none"
          className="max-h-full max-w-full object-contain"
        />
      )}
      {shouldLoad && active && (
        <button
          type="button"
          aria-label="View video fullscreen"
          onClick={expandVideo}
          className="absolute right-0 top-0 grid size-11 place-items-center text-white lg:hidden"
        >
          <span className="rounded-full bg-black/65 p-2">
            <Maximize2 className="size-4" aria-hidden />
          </span>
        </button>
      )}
    </div>
  );
}

function OpsSplit({
  id,
  title,
  src,
  poster,
  details,
}: {
  id: string;
  title: string;
  src: string;
  poster: string;
  details: MediaDetails;
}) {
  const frameClass =
    "relative aspect-video overflow-hidden rounded-[10px] bg-[#0b0b0b] shadow-[0_0_28px_rgba(61,184,207,0.45),0_12px_40px_rgba(0,0,0,0.6)]";

  return (
    <section
      id={id}
      aria-label={title.replace(/\n/g, " ")}
      className="scroll-mt-20 bg-black px-4 py-8 md:px-12 lg:px-24 lg:py-24"
    >
      <div className="mx-auto grid max-w-[1440px] gap-4 lg:grid-cols-[minmax(270px,0.58fr)_minmax(0,1.42fr)] lg:gap-16">
        <div className="min-w-0 space-y-2 lg:space-y-4">
          <p className="flex items-center gap-3 text-base font-medium tracking-wide text-[#60c7d8] before:h-px before:w-8 before:bg-current md:text-xl lg:h-10">
            e.g. Use Case
          </p>
          <Headline
            unstyled
            text={title}
            className="text-[clamp(2.5rem,4.5vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.04em] max-lg:text-balance max-lg:text-[clamp(1.75rem,7.7vw,2.5rem)] max-lg:leading-[1.1]"
          />
        </div>
        <MediaDetailsTabs details={details} frameClassName={frameClass}>
          <Frame src={src} poster={poster} />
        </MediaDetailsTabs>
      </div>
    </section>
  );
}

function GateHero({ children }: { children?: ReactNode }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useVisiblePlayback(videoRef);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const video = videoRef.current;
    if (!video || !reduced) return;
    video.pause();
    const holdLastFrame = () => {
      if (Number.isFinite(video.duration)) {
        video.currentTime = Math.max(0, video.duration - 0.05);
      }
    };
    if (video.readyState >= 1) holdLastFrame();
    else video.addEventListener("loadedmetadata", holdLastFrame, { once: true });
    return () => video.removeEventListener("loadedmetadata", holdLastFrame);
  }, []);

  return (
    <div className="relative isolate bg-black">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <video
            ref={videoRef}
            src={MEDIA.cameras}
            poster={MEDIA.camerasPoster}
            loop
            muted
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/25" />
        </div>
      </div>

      <section id="gate" className="relative z-10">
        <div className="flex min-h-svh flex-col justify-end px-6 pb-12 pt-24 md:min-h-screen md:px-12 md:pb-10">
          <div className="mr-auto flex w-fit flex-col items-start">
            <h2 className="text-[clamp(4.5rem,16vw,11rem)] font-medium leading-none tracking-[-0.045em] text-white">
              Simpnify
            </h2>
            <p className="mt-2 text-sm tracking-[0.28em] text-white/60">
              by Ventionex
            </p>
          </div>
        </div>
      </section>

      <div className="relative z-10">{children}</div>
    </div>
  );
}

const PLATFORM_DESCRIPTION_CLASS = "text-[18px] leading-relaxed text-white/85 md:text-[20px]";

function PlatformShowcase({
  id, title, subtitle, src, poster,
}: {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  poster: string;
}) {
  return (
    <section id={id} className="scroll-mt-16 bg-black px-4 py-8 md:px-12 lg:pb-24 lg:pt-16">
      <div className="mx-auto mb-5 max-w-[76rem] text-center lg:mb-4 lg:py-3">
        <Headline text={title} className="platform-feature-title" />
        <p className={cn(
          "mx-auto mt-3 max-w-5xl max-lg:text-pretty max-md:text-base max-md:leading-6 lg:leading-8",
          PLATFORM_DESCRIPTION_CLASS,
          id !== "workflow-engine" && "lg:text-[22px]",
        )}>
          {subtitle}
        </p>
      </div>
      <div className="relative mx-auto aspect-video max-w-5xl overflow-hidden rounded-xl border border-white/10 bg-[#071014]">
        <Frame src={src} poster={poster} />
      </div>
    </section>
  );
}

function ScrollNavigation() {
  const [showSiteNav, setShowSiteNav] = useState(false);
  const [activeNavHref, setActiveNavHref] = useState<string | null>(null);
  useEffect(() => {
    const gate = document.getElementById("gate");
    const segments = SCROLL_NAV_SEGMENTS.map(({ id, href }) => ({
      element: document.getElementById(id),
      href,
      top: Infinity,
    }));
    let navStart = 0;
    let markerOffset = 0;
    let previousHref: string | null = null;
    let solid = false;
    const syncScrollState = () => {
      const y = window.scrollY;
      if (solid !== (y > navStart)) {
        solid = y > navStart;
        setShowSiteNav(solid);
      }

      const marker = y + markerOffset;
      let href: string | null = null;
      for (const segment of segments) {
        if (segment.top > marker) break;
        href = segment.href;
      }
      if (previousHref !== href) {
        previousHref = href;
        setActiveNavHref(href);
      }
    };

    // Section positions only change when the layout changes.
    const measure = () => {
      const y = window.scrollY;
      markerOffset = window.innerHeight * 0.38;
      if (gate) navStart = gate.getBoundingClientRect().bottom + y - window.innerHeight * 0.42;
      for (const segment of segments) {
        if (segment.element) segment.top = segment.element.getBoundingClientRect().top + y;
      }
      syncScrollState();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    window.addEventListener("scroll", syncScrollState, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", syncScrollState);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return <LandingPillHeader solid={showSiteNav} activeHref={activeNavHref} />;
}

export function LandingGothamScroll() {
  return (
    <div className="relative bg-black text-white">
      <ScrollNavigation />

      <GateHero>
        <section
          id="scroll-about"
          className="relative scroll-mt-16 border-t border-white/10 bg-gradient-to-b from-black/30 via-black/70 to-black px-4 pb-4 pt-8 md:px-12 md:pb-6 lg:scroll-mt-0 lg:px-16 lg:pt-16"
        >
          <div className="mx-auto max-w-6xl">
            <Headline text={PLATFORM_INTRO.title} className="platform-showcase-title" />
            <p className={cn("mt-3 text-center lg:mt-8", PLATFORM_DESCRIPTION_CLASS)}>
              {PLATFORM_INTRO.subtitle}
            </p>
          </div>
          <div className="mt-8 w-full lg:mt-36">
            <PlatformStatBar
              stats={COMPANY_STATS}
              className={COMPANY_STATS_BAND_SURFACE_CLASS}
            />
          </div>
        </section>
      </GateHero>

      <PlatformShowcase
        id="scroll-floor"
        title="One Unified Operational View, for every site, every asset"
        subtitle="See the location, status, relationships, and active incidents of assets across all your operations—from a regional overview down to an individual device."
        src={MEDIA.floor}
        poster={MEDIA.floorPoster}
      />
      <SectionGap />
      <PlatformShowcase
        id="workflow-engine"
        title="Dynamic Workflow Engine for daily operations and critical incidents"
        subtitle="Create on-screen standard operating procedures (SOPs) that guide operators through each step and bring controls from multiple systems together. Track completed steps to support compliance and manage risk."
        src={MEDIA.workflow}
        poster={MEDIA.workflowPoster}
      />
      <SectionGap />
      <PlatformShowcase
        id="mobile-app"
        title="Advanced Mobile App for every field operation"
        subtitle="Field teams can check patrol routes, respond to alerts, and send incident reports to the control room from their phones."
        src={MEDIA.mobile}
        poster={MEDIA.mobilePoster}
      />
      <SectionGap />
      <PlatformShowcase
        id="aura"
        title="Meet AURA, your AI operations assistant"
        subtitle="Get clear answers and practical guidance at your fingertips with natural language."
        src={MEDIA.aura}
        poster={MEDIA.auraPoster}
      />
      <div className="px-4 md:px-12 lg:px-16">
        <div className={cn(COMPANY_STATS_BAND_SURFACE_CLASS, "flex items-center justify-center gap-8")}>
          <span aria-hidden="true" className="hidden h-px max-w-40 flex-1 bg-gradient-to-r from-transparent to-cyan-300/60 md:block" />
          <p className={cn(PLATFORM_DESCRIPTION_CLASS, "text-center text-balance")}>
            For complete features, please{" "}
            <a
              href="#scroll-contact"
              className="whitespace-nowrap rounded-sm font-semibold text-cyan-300 underline decoration-cyan-300/50 underline-offset-[6px] transition-colors hover:text-white hover:decoration-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
            >
              contact us
            </a>{" "}
            for further info.
          </p>
          <span aria-hidden="true" className="hidden h-px max-w-40 flex-1 bg-gradient-to-l from-transparent to-cyan-300/60 md:block" />
        </div>
      </div>
      <div id="scroll-use-cases" className="scroll-mt-20">
        <OpsSplit
          id="scroll-radar"
          title={"Radar\ntracking"}
          src={MEDIA.radar}
          poster={MEDIA.radarPoster}
          details={FILM_DETAILS.radar}
        />
        <OpsSplit
          id="scroll-perimeter"
          title={"Perimeter\nintrusion"}
          src={MEDIA.perimeter}
          poster={MEDIA.perimeterPoster}
          details={FILM_DETAILS.perimeter}
        />
        <OpsSplit
          id="scroll-fire"
          title={"Fire\non the site"}
          src={MEDIA.fire}
          poster={MEDIA.firePoster}
          details={FILM_DETAILS.fire}
        />
        <OpsSplit
          id="scroll-sos"
          title={"SOS\nin the field"}
          src={MEDIA.sos}
          poster={MEDIA.sosPoster}
          details={FILM_DETAILS.sos}
        />
        <OpsSplit
          id="scroll-mobile"
          title={"Patrol checkpoints\nverified on mobile"}
          src={MEDIA.patrol}
          poster={MEDIA.patrolPoster}
          details={FILM_DETAILS.patrol}
        />
      </div>

      <AdvantageSection />

      <section
        id="scroll-contact"
        className="scroll-mt-20 bg-black px-6 py-14 md:px-16 md:py-20"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-4">
          {OFFICES.map((office, i) => (
            <div
              key={office.country}
              className={cn(
                "border-b border-white/10 py-8 sm:px-6 lg:border-b-0",
                i === 0 && "lg:pl-0",
                i > 0 && "lg:border-l",
              )}
            >
              <p className="text-[11px] font-medium tracking-[0.22em] text-secondary">
                {office.country.toUpperCase()}
              </p>
              <p className="mt-4 text-sm leading-6 text-white/70">
                {office.address}
              </p>
              <div className="mt-4 space-y-1 text-sm text-white/50">
                {office.phones.map((phone) => (
                  <p key={phone}>
                    Tel.{" "}
                    <a
                      href={toTelHref(phone)}
                      className="text-white hover:text-secondary"
                    >
                      {phone}
                    </a>
                  </p>
                ))}
                {office.fax ? <p>Fax {office.fax}</p> : null}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-6 text-sm">
          <span className="font-semibold text-white">General enquiries</span>
          <a href={`mailto:${EMAIL}`} className="text-secondary hover:underline">
            {EMAIL}
          </a>
        </div>
      </section>
    </div>
  );
}

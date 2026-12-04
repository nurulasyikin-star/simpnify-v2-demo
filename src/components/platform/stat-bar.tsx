"use client";

import { Building2, CalendarDays, Layers, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { CompanyStat } from "@/lib/platform/types";
import { cn } from "@/lib/utils";

const STAT_ICONS: Record<NonNullable<CompanyStat["icon"]>, LucideIcon> = {
  calendar: CalendarDays,
  building: Building2,
  layers: Layers,
};

export const COMPANY_STATS_BAND_SURFACE_CLASS =
  "relative w-full overflow-hidden rounded-2xl border border-cyan-300/15 bg-[#06141b]/80 px-4 py-6 shadow-[0_0_40px_-12px_rgba(34,211,238,0.25),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md before:pointer-events-none before:absolute before:inset-x-8 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-cyan-300/40 before:to-transparent md:px-8 md:py-7";

const STAT_ITEM_BASE =
  "flex items-center justify-center gap-4 px-4 py-1 text-left sm:px-6 md:gap-5 md:px-8";
const STAT_ITEM_DIVIDER =
  "sm:relative sm:before:pointer-events-none sm:before:absolute sm:before:left-0 sm:before:top-1/2 sm:before:h-10 sm:before:w-px sm:before:-translate-y-1/2 sm:before:bg-white/15";
const STAT_ICON_CLASS =
  "size-7 shrink-0 text-cyan-300/90 drop-shadow-[0_0_6px_rgba(34,211,238,0.45)] md:size-8";
const STAT_VALUE_CLASS =
  "shrink-0 font-sans text-[2.5rem] font-bold leading-none tabular-nums tracking-tight text-cyan-300 drop-shadow-[0_0_14px_rgba(34,211,238,0.35)] md:text-5xl";
const STAT_LABEL_CLASS =
  "max-w-[11rem] font-sans text-[0.8125rem] leading-snug text-white/80 md:text-sm";

type PlatformStatBarProps = {
  stats: CompanyStat[];
  className?: string;
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

function useCountUp(target: number, active: boolean, durationMs = 1600) {
  const [value, setValue] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!active) {
      setValue(0);
      return;
    }

    if (reducedMotion) {
      setValue(target);
      return;
    }

    let frame = 0;
    let startTime: number | null = null;

    const tick = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, durationMs, reducedMotion, target]);

  return value;
}

export type PlatformAnimatedStatProps = CompanyStat & {
  itemClassName?: string;
  valueClassName?: string;
  labelClassName?: string;
};

export function PlatformAnimatedStat({
  value,
  suffix,
  label,
  icon,
  itemClassName = STAT_ITEM_BASE,
  valueClassName = STAT_VALUE_CLASS,
  labelClassName = STAT_LABEL_CLASS,
}: PlatformAnimatedStatProps) {
  const itemRef = useRef<HTMLLIElement>(null);
  const [inView, setInView] = useState(false);
  const displayValue = useCountUp(value, inView);

  useEffect(() => {
    const node = itemRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const Icon = icon ? STAT_ICONS[icon] : null;

  return (
    <li ref={itemRef} className={itemClassName}>
      {Icon ? <Icon className={STAT_ICON_CLASS} strokeWidth={1.5} aria-hidden /> : null}
      <p className={valueClassName} aria-label={`${value}${suffix ?? ""} ${label}`}>
        <span aria-hidden>{displayValue}</span>
        {suffix ? <span aria-hidden>{suffix}</span> : null}
      </p>
      <p className={labelClassName}>{label}</p>
    </li>
  );
}

export function PlatformStatBar({ stats, className }: PlatformStatBarProps) {
  return (
    <section
      className={
        className ??
        "border-y border-white/10 bg-[var(--platform-surface-raised)] px-6 py-10 md:px-16 md:py-12"
      }
      aria-label="Company highlights"
    >
      <div className="mx-auto max-w-7xl">
        <ul
          className={cn(
            "grid gap-10 sm:gap-0",
            stats.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3",
          )}
        >
          {stats.map((stat, index) => (
            <PlatformAnimatedStat
              key={stat.label}
              {...stat}
              itemClassName={cn(STAT_ITEM_BASE, index > 0 && STAT_ITEM_DIVIDER)}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

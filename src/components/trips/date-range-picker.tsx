"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { RangeEnd } from "@/lib/dates/range";
import type { DateRangeCalendar } from "./date-range-calendar";
import { DateField, type DateRangePickerProps } from "./date-range-field";

export type { DateRangeLabels } from "./date-range-field";

const loadCalendar = () => import("./date-range-calendar").then((m) => m.DateRangeCalendar);
/** A failure here is met again, and handled, by the press. */
const fetchAhead = () => void loadCalendar().catch(() => {});
/** The calendar is fetched once its fields are this close to the screen. */
const NEAR = "200px";

/**
 * Two dates, as two fields that open one calendar (date-range-calendar.tsx). Only the fields come
 * with the page: the calendar, with the motion library its sheet moves by, is about 60 KB, more than
 * the rest of a trip's own scripts, so it is fetched once the page is quiet and the fields are near
 * the screen, and takes their place, open, when one is pressed.
 */
export function DateRangePicker(props: DateRangePickerProps) {
  const { value, today, locale, labels, className } = props;
  const box = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState<{ Calendar: typeof DateRangeCalendar; at: RangeEnd } | null>(null);
  const [failed, setFailed] = useState<{ error: unknown } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || !("IntersectionObserver" in window)) return;
    let idle = 0;
    const hasIdle = typeof window.requestIdleCallback === "function";
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        // Safari has no requestIdleCallback.
        idle = hasIdle ? window.requestIdleCallback(fetchAhead, { timeout: 4000 }) : window.setTimeout(fetchAhead, 1500);
      },
      { rootMargin: NEAR },
    );
    near.observe(el);
    return () => {
      near.disconnect();
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  // To the page's error screen, which reloads a tab older than the last deploy by itself (lib/stale-build.ts).
  if (failed) throw failed.error;
  if (opened) return <opened.Calendar {...props} openOnMount={opened.at} />;

  const open = (at: RangeEnd) => {
    if (!today) return;
    void loadCalendar().then(
      (Calendar) => setOpened({ Calendar, at }),
      (error: unknown) => setFailed({ error }),
    );
  };
  return (
    <div ref={box} className={cn("@container", className)}>
      <div className="grid grid-cols-2 gap-2.5" onPointerEnter={fetchAhead} onFocus={fetchAhead}>
        {(["start", "end"] as const).map((which) => (
          <DateField
            key={which}
            label={which === "start" ? labels.start : labels.end}
            extra={which === "end" ? labels.optional : undefined}
            date={value[which]}
            empty={labels.add}
            locale={locale}
            expanded={false}
            active={false}
            onOpen={() => open(which)}
          />
        ))}
      </div>
    </div>
  );
}

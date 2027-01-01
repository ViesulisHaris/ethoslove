"use client";

import type { RefObject } from "react";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Ymd } from "@/lib/dates/calendar";
import { formatLong, formatShort, type DateRange } from "@/lib/dates/range";

export type DateRangeLabels = {
  /** The two fields: "Depart" and "Return". */
  start: string;
  end: string;
  /** Said after the end's label when it can be left empty: "optional". */
  optional?: string;
  /** The dialog's name. */
  title: string;
  /** An empty field: "Add date". */
  add: string;
  roundTrip: string;
  oneWay: string;
  tripType: string;
  quick: string;
  thisWeekend: string;
  nextWeekend: string;
  weekAway: string;
  nights: (count: number) => string;
  pickStart: string;
  pickEnd: string;
  clear: string;
  done: string;
  close: string;
  previous: string;
  next: string;
  today: string;
};

export type DateRangePickerProps = {
  value: DateRange;
  onChange: (range: DateRange) => void;
  /** The visitor's own today. The server doesn't know it, so until the browser does the fields show and don't open. */
  today: Ymd | undefined;
  locale: "en" | "es";
  labels: DateRangeLabels;
  /** A one-way switch in the picker, which drops the end and keeps it off. */
  allowOneWay?: boolean;
  /**
   * The row of the form the fields sit in (the fields themselves by default). The card centres on
   * the white card around it, a little wider than that card, so none of its edges runs along the
   * edge of a box underneath: near misses of a few pixels, and the corners of the boxes below
   * peeking out beside its round ones, are what make a popover look stuck on. Without such a card
   * it centres on the row.
   */
  alignTo?: RefObject<HTMLElement | null>;
  className?: string;
};

type DateFieldProps = {
  ref?: RefObject<HTMLButtonElement | null>;
  label: string;
  extra?: string;
  date: Ymd | "";
  empty: string;
  /** The return while the trip is one way: still a button, since a tap on it asks for a return again. */
  muted?: boolean;
  locale: "en" | "es";
  expanded: boolean;
  active: boolean;
  onOpen: () => void;
};

/** One end, as a field the size of an airport's: the label in small capitals, the date as people say it. */
export function DateField({ ref, label, extra, date, empty, muted = false, locale, expanded, active, onOpen }: DateFieldProps) {
  return (
    <button
      ref={ref}
      type="button"
      data-date={date}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-label={`${label}${extra ? ` (${extra})` : ""}: ${date ? formatLong(date, locale) : empty}`}
      onClick={onOpen}
      className={cn(
        "flex h-14 min-w-0 items-center gap-2.5 rounded-2xl border border-forest/15 bg-card px-3 text-left transition-[border-color,box-shadow] duration-200 hover:border-forest/30 @xs:px-4",
        active && "border-rose/50 shadow-[0_0_0_4px_rgba(178,58,94,0.12)] hover:border-rose/50",
        muted && "border-dashed border-forest/20 bg-transparent",
      )}
    >
      <CalendarDays aria-hidden="true" className={cn("hidden size-[18px] shrink-0 @xs:block", muted ? "text-forest/30" : "text-rose-deep")} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[12px] leading-none font-semibold tracking-wide text-forest/65 uppercase">
          {label}
          {/* Only where it fits: at 320px it would cut the label to "Return · opt…". The field's name still says it. */}
          {extra ? <span className="hidden font-normal tracking-normal normal-case @min-[17rem]:inline"> · {extra}</span> : null}
        </span>
        <span className={cn("mt-1 truncate text-[16px] leading-tight", date ? "font-medium text-forest" : "text-forest/40")}>{date ? formatShort(date, locale) : empty}</span>
      </span>
    </button>
  );
}

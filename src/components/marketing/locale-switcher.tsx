"use client";

import { useState, useTransition, type ComponentProps } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import type { LocaleMenu as LocaleMenuType } from "./locale-menu";

const loadMenu = () => import("./locale-menu").then((m) => m.LocaleMenu);
/** Fetched ahead as a pointer or the focus reaches the pill; a failure here is met again, and handled, by the press. */
const fetchAhead = () => void loadMenu().catch(() => {});

/**
 * The language, as a small pill (a globe and "EN") in a 44px target, opening the site's menu card
 * with the languages by their own names, the one in use checked. `tone="dark"` is for the wine footer.
 *
 * It is on every page and hardly ever pressed, and the menu with what places it on the screen is
 * about 20 KB: so the pill is a plain button until someone goes for it, and the menu takes its place, open.
 */
export function LocaleSwitcher({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [Menu, setMenu] = useState<typeof LocaleMenuType | null>(null);

  const change = (next: Locale) => {
    if (next === locale) return;
    startTransition(() => {
      router.replace(pathname, { locale: next });
    });
  };
  const open = () =>
    void loadMenu().then(
      (menu) => setMenu(() => menu),
      // The menu didn't arrive (a tab older than the last deploy): there are two languages, so give them the other one.
      () => change(routing.locales.find((l) => l !== locale) ?? locale),
    );

  const pill = { className, tone, locale, disabled: pending };
  if (Menu) return <Menu locale={locale} onChange={change} trigger={<LocalePill {...pill} />} />;
  return (
    <LocalePill
      {...pill}
      aria-haspopup="menu"
      aria-expanded={false}
      data-state="closed"
      onPointerEnter={fetchAhead}
      onFocus={fetchAhead}
      onClick={open}
      onKeyDown={(event) => {
        // As the menu's own trigger does; Enter and Space come as a click.
        if (event.key !== "ArrowDown") return;
        event.preventDefault();
        open();
      }}
    />
  );
}

/** The pill itself; what the menu adds to its trigger (its state, its handlers, its ref) lands on the button. */
function LocalePill({ className, tone, locale, ...button }: ComponentProps<"button"> & { tone: "light" | "dark"; locale: Locale }) {
  const t = useTranslations("common");
  const dark = tone === "dark";
  return (
    <button type="button" {...button} className={cn("group inline-flex h-11 shrink-0 items-center rounded-full px-0.5 outline-none disabled:opacity-60", className)}>
      <span
        className={cn(
          // The focus ring is the site's own (2px, --ring, 3px out), drawn round the pill that shows rather
          // than the 44px target around it; a paler ring of its own read at under 3:1 on the glass.
          "inline-flex h-8 items-center gap-1.5 rounded-full pr-2 pl-2.5 text-[12.5px] font-semibold tracking-[0.04em] ring-1 transition-[background-color,color,box-shadow,scale] duration-200 ease-(--ease-out-quint) group-focus-visible:outline-2 group-focus-visible:outline-offset-3 group-focus-visible:outline-(--ring) group-active:scale-[0.97]",
          dark
            ? "text-cream/75 ring-white/15 group-hover:bg-white/10 group-hover:text-cream group-data-[state=open]:bg-white/10 group-data-[state=open]:text-cream"
            : "bg-white/55 text-forest/75 ring-forest/10 group-hover:bg-white group-hover:text-forest group-data-[state=open]:bg-white group-data-[state=open]:text-forest dark:bg-white/[0.07] dark:group-hover:bg-white/[0.14] dark:group-data-[state=open]:bg-white/[0.14]",
        )}
      >
        <Globe aria-hidden="true" className="size-3.5" strokeWidth={1.9} />
        {/* The name a screen reader gives it, "Language EN", holds the "EN" it shows. */}
        <span className="sr-only">{t("language")} </span>
        <span className="uppercase">{locale}</span>
        <ChevronDown aria-hidden="true" className="size-3 opacity-55 transition-transform duration-200 ease-(--ease-out-quint) group-data-[state=open]:rotate-180" strokeWidth={2.2} />
      </span>
    </button>
  );
}

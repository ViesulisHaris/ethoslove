"use client";

import { CalendarHeart, Gift, Settings, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu, type ShellUser } from "./user-menu";

type Tab = { href: string; label: string; Icon: LucideIcon };

/** One 44px round control at the end of the row, on the same quiet card the tabs sit on. */
const ROUND =
  "inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-card/80 text-foreground/80 ring-1 ring-foreground/[0.07] transition-[background-color,color,scale] duration-200 ease-(--ease-out-quint) outline-none hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) active:scale-[0.97] disabled:opacity-60";

/**
 * The signed-in pages' own row, under the site's header: My gifts, My dates and Account as three
 * pills on one track, the one you are on in the header's blush, and at the far end the theme and
 * who is signed in (with the way out). It replaced a sidebar that made these pages look like another
 * product (the owner, 9 Dec 2026: "so this is a part of the whole page, not some other thing").
 *
 * Not shown inside the iPhone app, whose own bar and tabs stand in for it, as they did for the sidebar.
 */
export function AccountBar({ user }: { user: ShellUser | null }) {
  const t = useTranslations("common");
  const pathname = usePathname();

  const tabs: Tab[] = [
    { href: "/dashboard", label: t("dashboard"), Icon: Gift },
    { href: "/my-dates", label: t("myDates"), Icon: CalendarHeart },
    { href: "/account", label: t("account"), Icon: Settings },
  ];

  return (
    <div data-app-hide data-account-bar className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 pt-3 sm:px-6 sm:pt-5">
      {/* On a 320px phone in Spanish the three don't fit beside the account pill: the track scrolls sideways there, and nowhere wider. */}
      <nav aria-label={t("accountNav")} className="-m-1 min-w-0 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ul className="inline-flex items-center gap-0.5 rounded-full bg-card/80 p-1 ring-1 ring-foreground/[0.07]">
          {tabs.map(({ href, label, Icon }) => {
            const here = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={here ? "page" : undefined}
                  className={cn(
                    "inline-flex h-9 items-center gap-2 rounded-full px-3 text-[14.5px] font-medium tracking-[-0.005em] whitespace-nowrap transition-[background-color,color,scale] duration-200 ease-(--ease-out-quint) outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) active:scale-[0.97] max-[359px]:px-2 max-[359px]:text-[13.5px] sm:px-4",
                    // A 44px target round a 36px pill: the track is 4px of the difference on each side.
                    "relative after:absolute after:-inset-y-1 after:inset-x-0",
                    here ? "bg-blush-paper text-rose-deep dark:bg-white/10 dark:text-blush" : "text-foreground/70 hover:text-foreground",
                  )}
                >
                  <Icon aria-hidden="true" className="hidden size-4 sm:block" strokeWidth={1.9} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="flex shrink-0 items-center gap-1.5">
        <ThemeToggle className={cn(ROUND, "hidden w-11 sm:inline-flex")} />
        {user ? <UserMenu user={user} className={cn(ROUND, "gap-2 px-1 md:pr-3")} /> : null}
      </div>
    </div>
  );
}

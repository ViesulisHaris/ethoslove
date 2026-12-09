"use client";

import { Laptop, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useMounted } from "@/hooks/use-mounted";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

/**
 * Light, Dark or System, as the rows of a menu: the theme toggle's own menu on a desk, and a part of
 * the account menu on a phone, where the account row has no room for a button of its own.
 */
export function ThemeChoices() {
  const t = useTranslations("common");
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  return (
    <>
      <DropdownMenuLabel>{t("theme")}</DropdownMenuLabel>
      {/* Radio items: the theme in use is checked (and says so to a screen reader), not only coloured. */}
      {/* "" until mounted: the server can't know the stored theme, and the group stays controlled throughout. */}
      <DropdownMenuRadioGroup value={mounted ? (theme ?? "light") : ""} onValueChange={setTheme}>
        {(
          [
            ["light", Sun, t("themeLight")],
            ["dark", Moon, t("themeDark")],
            ["system", Laptop, t("themeSystem")],
          ] as const
        ).map(([value, ItemIcon, label]) => (
          <DropdownMenuRadioItem key={value} value={value}>
            <ItemIcon />
            {label}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </>
  );
}

/** The theme, as a round 44px button in the account row: a sun or a moon, opening the three choices. */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("common");
  const { resolvedTheme } = useTheme();
  const mounted = useMounted();

  const Icon = mounted && resolvedTheme === "dark" ? Moon : Sun;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label={t("theme")} className={className}>
          <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.9} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <ThemeChoices />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

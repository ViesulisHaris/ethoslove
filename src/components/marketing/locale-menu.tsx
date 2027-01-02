"use client";

import type { ReactElement } from "react";
import { useTranslations } from "next-intl";
import { LOCALE_LABELS, routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { TILE } from "@/components/pickers/styles";

/** The language menu, fetched by its pill (locale-switcher.tsx) on the first press and opened at once. */
export function LocaleMenu({ locale, onChange, trigger }: { locale: Locale; onChange: (next: Locale) => void; trigger: ReactElement }) {
  const t = useTranslations("common");
  return (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      {/* Over the phone menu (80), which it also opens from. */}
      <DropdownMenuContent align="end" className="z-[85] w-60">
        <DropdownMenuLabel>{t("language")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={locale} onValueChange={(next) => onChange(next as Locale)}>
          {routing.locales.map((l) => (
            <DropdownMenuRadioItem key={l} value={l} className="px-2.5">
              <span aria-hidden="true" className={cn(TILE, "text-[11.5px] font-semibold tracking-[0.06em] uppercase")}>
                {l}
              </span>
              <span lang={l} className="flex-1 text-[15px] font-semibold">
                {LOCALE_LABELS[l]}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

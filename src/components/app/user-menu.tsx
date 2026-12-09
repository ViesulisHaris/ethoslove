"use client";

import { useTransition } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ThemeChoices } from "./theme-toggle";

export type ShellUser = { email: string; name: string | null };

/**
 * Who is signed in, as a pill at the end of the account row: their initials in a rose circle, their
 * name beside it from a tablet up, and a menu with the address they signed in with and the way out.
 * On a phone the menu also holds the theme, which has a button of its own on anything wider.
 */
export function UserMenu({ user, className }: { user: ShellUser; className?: string }) {
  const t = useTranslations("common");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const initials = (user.name ?? user.email).slice(0, 2).toUpperCase();

  const logout = () => {
    startTransition(async () => {
      await fetch("/auth/signout", { method: "POST" });
      router.push("/");
      router.refresh();
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" disabled={pending} aria-label={user.name ?? user.email} className={cn("group", className)}>
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-rose-tint text-[12px] font-semibold tracking-wide text-rose-ink dark:bg-white/10 dark:text-blush">
            {initials}
          </span>
          <span translate="no" className="hidden max-w-40 truncate text-sm font-medium md:block">
            {user.name ?? user.email}
          </span>
          <ChevronDown aria-hidden="true" className="hidden size-3.5 shrink-0 opacity-55 transition-transform duration-200 ease-(--ease-out-quint) group-data-[state=open]:rotate-180 md:block" strokeWidth={2.2} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel translate="no" className="truncate text-[13px] font-normal tracking-normal normal-case">
          {user.email}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="sm:hidden">
          <ThemeChoices />
          <DropdownMenuSeparator />
        </div>
        <DropdownMenuItem onSelect={logout}>
          <LogOut className="size-4" />
          {t("logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

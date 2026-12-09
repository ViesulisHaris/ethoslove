import { headers } from "next/headers";
import { setRequestLocale } from "next-intl/server";
import { ASKED_PATH_HEADER, wallNext } from "@/lib/auth/sign-in-wall";
import { ClientMessages } from "@/i18n/client-messages";
import { redirect } from "@/i18n/navigation";
import { isConfigured } from "@/lib/env";
import { getCurrentUser } from "@/lib/auth/get-user";
import { AccountBar } from "@/components/app/account-bar";
import { AppTheme } from "@/components/app/app-theme";
import { MarketingHeader } from "@/components/marketing/header";
import { MarketingFooter } from "@/components/marketing/footer";
import { SiteMotion } from "@/components/motion/site-motion";
import { SupportLauncher } from "@/components/support/support-launcher";

/**
 * The signed-in pages (My gifts, My dates, Account), in the site's own frame: the same floating
 * header and the same footer as every public page, and under the header a row of their own
 * (components/app/account-bar.tsx). They had a sidebar and a palette of their own until 9 Dec 2026,
 * and read as another product. Without Supabase configured each page renders a "not connected" state.
 */
export default async function AppLayout({ children, params }: LayoutProps<"/[currency]/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await getCurrentUser();
  if (!user && isConfigured.supabase) {
    // Where the person was going, so signing in carries on there (walk-make-4).
    const next = wallNext((await headers()).get(ASKED_PATH_HEADER));
    redirect({ href: next ? { pathname: "/login", query: { next } } : "/login", locale });
  }

  return (
    <ClientMessages scope="(app)/layout" locale={locale}>
      <AppTheme>
        {/* The marketing layout's frame: the header floats, and the page starts below it. */}
        {/* data-header-offset: inside the iPhone app the header is hidden, and its room with it (globals.css). */}
        <div className="flex min-h-dvh flex-col bg-background text-foreground" data-header-offset style={{ "--header-h": "76px" } as React.CSSProperties}>
          <MarketingHeader signedIn={Boolean(user)} />
          <main id="main" className="flex-1 pt-[var(--header-h)]">
            <AccountBar user={user ? { email: user.email ?? "", name: (user.user_metadata?.full_name as string | undefined) ?? null } : null} />
            {children}
          </main>
          <MarketingFooter />
        </div>
        <SiteMotion />
        {isConfigured.supportChat ? <SupportLauncher /> : null}
      </AppTheme>
    </ClientMessages>
  );
}

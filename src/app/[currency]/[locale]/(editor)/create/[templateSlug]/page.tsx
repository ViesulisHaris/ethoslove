import type { Metadata } from "next";
import { ideaMode } from "@/lib/lifecycle/monthly-idea";
import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { GiftData, GiftLocale } from "@/lib/gift/schema";
import { isConfigured } from "@/lib/env";
import { redirect } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/auth/get-user";
import { getManifest } from "@/templates/manifests";
import { loadGiftForEdit } from "@/app/actions/gift";
import { EditorShell } from "@/components/editor/editor-shell";
import { resumePath, sendScreenPath } from "@/components/pricing/offers";
import type { RemoteGift } from "@/lib/editor/store";
import { shownReactions } from "@/lib/proof/proof";
import { AdTemplateView } from "@/components/shared/ad-pixels";
import { groupGiftsEnabled } from "@/lib/group/flag";
import { GroupMessages } from "@/i18n/client-messages";

export async function generateMetadata({ params }: Omit<PageProps<"/[currency]/[locale]/create/[templateSlug]">, "searchParams">): Promise<Metadata> {
  const { locale, templateSlug } = await params;
  const manifest = getManifest(templateSlug);
  const t = await getTranslations({ locale, namespace: "editor" });
  return { title: manifest ? `${t("title")} · ${manifest.name[locale as GiftLocale]}` : t("title"), robots: { index: false } };
}

export default async function CreatePage({ params, searchParams }: PageProps<"/[currency]/[locale]/create/[templateSlug]">) {
  const { locale, templateSlug } = await params;
  const { gift, group, resume } = await searchParams;
  const manifest = getManifest(templateSlug);
  if (!manifest) notFound();
  setRequestLocale(locale);

  // The newest approved real reaction in this page's language, for the pay panel's first line: read
  // through a cache, not per visit. None in this language: the panel opens with its outcome line.
  const [user, [reaction]] = await Promise.all([getCurrentUser(), shownReactions(1, locale === "es" ? "es" : "en")]);
  let remote: RemoteGift | null = null;
  if (user && typeof gift === "string") {
    const result = await loadGiftForEdit(gift);
    if (result.ok && result.data.templateSlug === templateSlug) {
      remote = {
        id: result.data.id,
        shortId: result.data.shortId,
        status: result.data.status as RemoteGift["status"],
        data: result.data.data as GiftData,
        unlockAt: result.data.unlockAt,
        timezone: result.data.timezone,
        hasPassword: result.data.hasPassword,
        updatedAt: result.data.updatedAt,
        readAt: result.data.readAt,
      };
    }
  }
  // Back from paying for a gift that can't be opened here: signed out, they sign in and come back to
  // it; gone, or another account's, they see their gifts. Never the template's own page: whatever gift
  // it holds, for somebody else, would open and go out in its place. Not while Next only draws this
  // page again for an action of its own (publishing): a gift whose draft was gone has just gone out.
  if (isConfigured.supabase && !remote && typeof gift === "string" && (resume === "publish" || resume === "open") && !(await headers()).has("next-action")) {
    const next = resume === "open" ? sendScreenPath(templateSlug, gift) : resumePath(templateSlug, undefined, gift);
    redirect({ href: user ? "/dashboard" : { pathname: "/login", query: { next } }, locale });
  }

  // Group cards are off until GROUP_GIFTS_ENABLED and a gallery template made for them. Under
  // `next dev` only, ?group=on|off shows either state of the switch for the reference template
  // (NODE_ENV is inlined at build: a production build never reads the query).
  const groupEnabled = process.env.NODE_ENV === "development" && (group === "on" || group === "off") ? group === "on" : groupGiftsEnabled();

  const shell = (
    <EditorShell
      slug={templateSlug}
      manifest={manifest}
      user={user ? { id: user.id, email: user.email ?? "" } : null}
      remote={remote}
      supabaseConfigured={isConfigured.supabase}
      aiEnabled={isConfigured.ai}
      paymentsEnabled={isConfigured.stripe}
      reaction={reaction ?? null}
      groupEnabled={groupEnabled}
      ideaMode={ideaMode()}
    />
  );

  return (
    <Suspense>
      {/* For the ad pixels' per-template audiences (lib/analytics/ads.ts); nothing without consent. */}
      <AdTemplateView slug={manifest.slug} tier={manifest.tier} />
      {/* A group card's words go to the browser only while group cards are on, and only with a
          template made for them, whose editor is the one place that reads them (the panel, and the
          send screen of a draft that holds notes). Off, that editor draws neither and is sent none;
          every other editor's source holds none of them either way
          (src/i18n/client-namespaces.ts, GROUP_WORDS). */}
      {groupEnabled && manifest.features.group ? <GroupMessages locale={locale}>{shell}</GroupMessages> : shell}
    </Suspense>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig } from "motion/react";
import type { CoverId, GiftData, GiftLocale, GiftMusic } from "@/lib/gift/schema";
import { cn } from "@/lib/utils";
import type { TemplateEvent, TemplateMode, TemplateModule } from "../types";
import { loadTemplate, loadedTemplate } from "../registry";
import { giftThemeVars } from "./theme";
import { usePreloadAssets } from "./hooks/use-preload-assets";
import { LoadingScreen } from "./LoadingScreen";
import { introVariantFor } from "./intro-variants";
import { Cover } from "./covers/Cover";
import { coverFor } from "./covers/follow";
import { Watermark } from "./Watermark";
import { TemplateErrorBoundary } from "./ErrorBoundary";
import { ReplyModeContext } from "./reply-mode";
import { GiftChromeContext } from "./gift-chrome";
import { UnwrapPeek } from "./UnwrapGift";
import { withFieldDefaults } from "./field-defaults";
import { isCatalogPreview } from "@/lib/gift/music";
import { SongStrip, songStripOn } from "./SongStrip";

const MIN_LOADING_MS = 1600;

export type GiftRendererProps = {
  slug: string;
  /** Omit in demo mode to use the template's bundled demo data. */
  data?: GiftData | null;
  mode: TemplateMode;
  demoLocale?: GiftLocale;
  onEvent?: (event: TemplateEvent) => void;
  onReact?: () => void;
  onMakeOne?: () => void;
  /** On a real gift page: the make-one button offers to send one back to the sender. */
  replyMode?: boolean;
  /** On a real gift page: where the end screen's "Keep this gift" goes. */
  keepHref?: string;
  /** On a real gift page: "Send one back" was tapped and the editor is on its way (the end screen's button shows it). */
  makeOnePending?: boolean;
  /** Change to remount the template (replay). */
  replayKey?: number;
  /** Show this cover regardless of the gift's own choice (demo pages, `?cover=`). */
  coverOverride?: CoverId;
  /** The cover for a gift that names none: a demo opens from the cover a new gift of its template starts with (components/gift/demo-gift.tsx). */
  coverFallback?: CoverId;
  /** A demo: the song's sound button stays in its opening place on the gift's own first screen too, until the first tap on the gift. */
  songOnOpening?: boolean;
  /**
   * Show the demo in another of the template's looks (`?look=` on a demo page), so each can be seen
   * and recorded without making a gift. The template checks it against its own looks and opens on
   * its first for one it doesn't have.
   */
  lookOverride?: string;
  /** Called when the recipient opens the cover: the moment a view counts. */
  onCoverOpened?: () => void;
  /**
   * Draw the gift in the first frame when this tab already has the template's code: the editor's
   * phone preview, which only starts when Preview is tapped. Without it a gift the page already holds
   * would still open behind a loading screen fading out.
   */
  instant?: boolean;
  className?: string;
};

/**
 * The one place a template gets mounted: gallery demo, editor preview, recipient page.
 * Handles lazy loading, asset preloading, the branded loading screen, theming, errors
 * and the watermark. Templates only ever see `TemplateProps`.
 */
export function GiftRenderer({
  slug,
  data,
  mode,
  demoLocale = "en",
  onEvent,
  onReact,
  onMakeOne,
  replyMode = false,
  keepHref,
  makeOnePending = false,
  replayKey = 0,
  coverOverride,
  coverFallback,
  songOnOpening = false,
  lookOverride,
  onCoverOpened,
  instant = false,
  className,
}: GiftRendererProps) {
  const [loaded, setLoaded] = useState<{ slug: string; mod: TemplateModule | null }>(() => {
    const here = instant ? loadedTemplate(slug) : null;
    return here ? { slug, mod: here } : { slug: "", mod: null };
  });
  const [minElapsed, setMinElapsed] = useState(mode === "preview");
  // The replay the cover was last opened for; a replay shows the cover again.
  const [openedFor, setOpenedFor] = useState<number | null>(null);
  // The end screen says when it is the thing being looked at, so the badge can get out of its way.
  const [endScreen, setEndScreen] = useState(false);
  // The replay whose gift has been tapped (songOnOpening): from then on the sound button is the corner pill.
  const [touchedFor, setTouchedFor] = useState<number | null>(null);
  const mod = loaded.slug === slug ? loaded.mod : null;
  const failed = loaded.slug === slug && loaded.mod === null && loaded.slug !== "";
  // A demo's well-known song, by template. The list (content/demo-songs.ts, 13 KB) is fetched only by
  // a demo that will use it: a gift someone made, which is most of what opens here, never needs it.
  const wantsSong = mode === "demo" && !data && songStripOn();
  const [demoMusic, setDemoMusic] = useState<{ slug: string; song: GiftMusic | undefined } | null>(null);
  const songSettled = !wantsSong || demoMusic?.slug === slug;

  useEffect(() => {
    let active = true;
    loadTemplate(slug)
      // Already drawn with this very template (instant): nothing to change, so nothing re-renders.
      .then((m) => active && setLoaded((was) => (was.slug === slug && was.mod === m ? was : { slug, mod: m })))
      .catch(() => active && setLoaded({ slug, mod: null }));
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!wantsSong) return;
    let active = true;
    import("@/content/demo-songs")
      .then((m) => m.demoSong(slug))
      // Without the list the demo plays its library track, as it does with the strip off.
      .catch(() => undefined)
      .then((song) => active && setDemoMusic({ slug, song }));
    return () => {
      active = false;
    };
  }, [wantsSong, slug]);

  useEffect(() => {
    if (mode === "preview") return;
    const id = setTimeout(() => setMinElapsed(true), MIN_LOADING_MS);
    return () => clearTimeout(id);
  }, [mode, replayKey]);

  const demo: GiftData | null = mod?.demoData[demoLocale] ?? mod?.demoData.en ?? null;
  // A demo, while the song strip is on, carries a well-known song for what the gift is for
  // (content/demo-songs.ts) in place of its library track; its own sounds are untouched. Never a
  // gift someone made, and with the switch off a demo is exactly as it was.
  const base: GiftData | null = useMemo(() => {
    if (data) return data;
    // Behind the loading screen until the song is known, so the demo never starts on one track and changes to another.
    if (!songSettled) return null;
    return demo && demoMusic?.song ? { ...demo, music: demoMusic.song } : demo;
  }, [data, demo, demoMusic, songSettled]);
  const resolved = useMemo(() => {
    if (!base) return base;
    const covered = coverOverride ? { ...base, cover: coverOverride } : coverFallback && !base.cover ? { ...base, cover: coverFallback } : base;
    const looked = lookOverride ? { ...covered, fields: { ...covered.fields, look: lookOverride } } : covered;
    // A setting the gift left out, or one its template can't take, reads as the template's default,
    // as the editor showed it: no template ever meets a hole in its own settings.
    const fields = mod && looked.fields && typeof looked.fields === "object" ? withFieldDefaults(mod.fieldsSchema, looked.fields) : looked.fields;
    return fields === looked.fields ? looked : { ...looked, fields };
  }, [base, coverOverride, coverFallback, lookOverride, mod]);
  const art = useMemo(() => (mod?.assets && resolved ? mod.assets(resolved) : []), [mod, resolved]);
  const preload = usePreloadAssets(resolved, Boolean(mod) && mode !== "preview", art);
  const ready = Boolean(mod && resolved) && (mode === "preview" || (preload.done && minElapsed));

  const watermarked = ready && !!resolved?.watermark && mode !== "preview";
  const chrome = useMemo(() => ({ watermarked, onEndScreen: setEndScreen, keepHref, makeOnePending }), [watermarked, keepHref, makeOnePending]);

  const theme = useMemo(
    () => (resolved ? giftThemeVars(resolved.accentColor, resolved.fontPairing) : undefined),
    [resolved],
  );

  const Template = mod?.Template;
  const coverLook = useMemo(() => (resolved?.cover && resolved.cover !== "classic" && mode !== "preview" ? coverFor(resolved.cover, slug, resolved.fields) : null), [resolved, mode, slug]);
  const coverOpen = !coverLook || openedFor === replayKey;

  return (
    <MotionConfig reducedMotion="user">
      {/*
       * translate="no": a gift is the sender's words, in whatever language they wrote them, and
       * the browser's translator took them for English and "translated" them — a Romanian message
       * came back reworded in the editor's preview. It also rewrote the template's text under
       * React's feet, mid-animation. The gift stays exactly as it was made.
       */}
      <div
        translate="no"
        className={cn("gift-root relative isolate h-full w-full overflow-hidden bg-night text-paper [container-type:size]", className)}
        style={theme}
        data-mode={mode}
        data-template={slug}
        onPointerDownCapture={songOnOpening && !coverLook && touchedFor !== replayKey ? (event) => { if (!(event.target instanceof Element && event.target.closest("[data-song-strip]"))) setTouchedFor(replayKey); } : undefined}
      >
        {ready && coverOpen && Template && resolved ? (
          <TemplateErrorBoundary locale={resolved.locale} slug={slug}>
            <ReplyModeContext.Provider value={replyMode}>
              <GiftChromeContext.Provider value={chrome}>
                <Template
                  key={replayKey}
                  data={resolved}
                  mode={mode}
                  onEvent={onEvent}
                  onReact={onReact}
                  onMakeOne={onMakeOne}
                />
              </GiftChromeContext.Provider>
            </ReplyModeContext.Provider>
          </TemplateErrorBoundary>
        ) : null}
        <AnimatePresence>
          {coverLook && resolved && !coverOpen ? (
            <Cover
              key={`cover-${replayKey}`}
              look={coverLook}
              recipientName={resolved.recipientName}
              locale={resolved.locale}
              ready={ready}
              onOpened={() => {
                setOpenedFor(replayKey);
                onCoverOpened?.();
              }}
            />
          ) : !coverLook && !ready ? (
            <LoadingScreen
              key="loading"
              recipientName={resolved?.recipientName}
              progress={mod ? preload.progress : 0}
              locale={resolved?.locale ?? demoLocale}
              variant={introVariantFor(slug, mod?.manifest)}
            />
          ) : null}
        </AnimatePresence>
        {failed ? (
          <div className="absolute inset-0 z-[70] grid place-items-center bg-night p-8 text-center text-paper">
            <p className="font-display text-xl">Unknown template “{slug}”.</p>
          </div>
        ) : null}
        {/* The still frame rarely shows the end screen, where a surprise inside waits: it peeks in instead, until the real one is in view. */}
        {mode === "preview" && ready && resolved?.unwrap && !endScreen ? <UnwrapPeek data={resolved} /> : null}
        {/* The real song, once, on a tap (./SongStrip.tsx): only with its switch on, on the opening screen as a sound button and in the opened gift as a small pill, never over the end screen, whose own card has it. */}
        {songStripOn() && mode !== "preview" && ready && !endScreen && resolved && isCatalogPreview(resolved.music) ? <SongStrip key={`song-${replayKey}`} music={resolved.music} locale={resolved.locale} onCover={!coverOpen || (songOnOpening && !coverLook && touchedFor !== replayKey)} /> : null}
        {/* The end screen carries the badge itself, so the floating one stands down while it shows. */}
        {watermarked && !endScreen && resolved ? <Watermark locale={resolved.locale} slug={slug} counted={replyMode} /> : null}
      </div>
    </MotionConfig>
  );
}

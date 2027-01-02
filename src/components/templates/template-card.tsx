"use client";

import { useState, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { GiftLocale } from "@/lib/gift/schema";
import type { TemplateManifest } from "@/templates/types";
import type { Featured } from "@/config/featured";

/**
 * Loaded on demand, not with the page. Importing it statically reaches the template registry and
 * every template behind it, which puts ~900KB of three.js into the gallery bundle for the two
 * templates that use WebGL — on a page that mounts a template only after someone taps "try it".
 */
const GiftRenderer = dynamic(
  () => import("@/templates/_shared/GiftRenderer").then((m) => m.GiftRenderer),
  { ssr: false },
);
import { PRODUCTS, formatAmount, templateProduct } from "@/lib/pricing/products";
import { sendsFree } from "@/lib/gift/free-tier";
import { useCurrency } from "@/lib/pricing/use-currency";
import { cn } from "@/lib/utils";
import { posterFit } from "./poster-fit";
import { useHoverFilm } from "./use-hover-film";

/** A card's width in a grid of them, as the browser picks its poster's file; a row that scrolls sideways passes its own. */
const GRID_SIZES = "(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

/**
 * Gallery card. Poster at rest, the captured preview video plays on hover,
 * and "Try the live demo" mounts the real template inside the card.
 */
/**
 * `linkQuery` rides on the card's two links (`?ref=watermark`), so where a visitor came from is in
 * the address of the editor they open, and survives a reload there on its way to checkout.
 */
export function TemplateCard({ manifest, index = 0, badge, linkQuery = "", marker, sizes = GRID_SIZES }: { manifest: TemplateManifest; index?: number; badge?: Featured; linkQuery?: string; marker?: string; sizes?: string }) {
  const locale = useLocale() as GiftLocale;
  const t = useTranslations();
  const [live, setLive] = useState(false);
  const currency = useCurrency();
  // A premium template is bought as one; a free template that has no free version any more
  // (lib/gift/free-tier.ts) costs its "make it special".
  const free = sendsFree(manifest);
  const price = formatAmount(PRODUCTS[templateProduct(manifest.tier, manifest.features)].amounts[currency], currency, locale);
  /** The first row on a phone and on a laptop: painted immediately, never faded in, never lazy. */
  const above = index < 4;

  // A phone fires mouseenter on tap too, and the looping preview then played on, off screen,
  // after the page had scrolled on; the preview is for a pointer resting on a card. It starts past
  // the recording's opening and the poster stays until it is really playing, and the film gets its
  // address on the first hover, not in the HTML (use-hover-film.ts).
  const { ref: videoRef, play, pause, loop } = useHoverFilm(manifest.slug, () => !live && window.matchMedia("(hover: hover)").matches, manifest.thumbnail.webm);

  return (
    <article
      // The first row ships visible. Past it a card rises into view as it is scrolled to, with the
      // site's one observer (motion/reveal-root.tsx), which arms only once it runs: before that, and
      // without JavaScript, every card is simply there. Sixty-one cards each with an animation of its
      // own and an observer of its own were most of the front page's work while it loaded.
      data-reveal={above ? undefined : ""}
      style={above ? undefined : ({ "--reveal-delay": `${(index % 3) * 60}ms` } as CSSProperties)}
      className="group flex h-full flex-col"
    >
      <div
        // A soft neutral behind the poster, not `bg-night`: until the browser has rasterised a
        // card — which on a busy first paint can be seconds — the box is what shows, and a
        // near-black rectangle on a cream page reads as broken. A warm grey reads as loading.
        className="relative aspect-[390/600] overflow-hidden rounded-[26px] bg-ink/10 shadow-[0_24px_50px_-30px_rgba(23,19,15,0.6)] ring-1 ring-black/5 transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-quint)] group-hover:-translate-y-1.5 group-hover:shadow-[0_34px_70px_-30px_rgba(23,19,15,0.7)]"
        onMouseEnter={play}
        onMouseLeave={pause}
      >
        {live ? (
          <div className="absolute inset-0">
            <GiftRenderer slug={manifest.slug} mode="demo" demoLocale={locale} />
          </div>
        ) : (
          <>
            {/*
             * Through next/image so the browser gets a poster the size of the card, not the
             * 1170×1800 capture. Measured on production in Chrome: the originals had finished
             * downloading by ~420ms, yet the first row sat black for seconds, because a 2MP
             * JPEG decodes async and only paints once a main thread busy hydrating for ~11s
             * frees a frame. A ~400px AVIF decodes in a blink. The first row is `priority`
             * (eager, fetchpriority=high); the rest stay lazy.
             *
             * And the first row decodes synchronously. Forcing `img.decode()` on three cards
             * that had sat black for nine seconds took 8ms in total: the cost was never the
             * decode, it was Chrome deferring it. `sync` makes it part of the paint instead.
             */}
            <Image
              src={manifest.thumbnail.poster}
              // The tagline says what the poster shows; Bing flags an empty alt on every card.
              alt={manifest.tagline[locale]}
              fill
              sizes={sizes}
              quality={75}
              priority={above}
              decoding={above ? "sync" : "async"}
              className={cn("object-cover", posterFit(manifest.thumbnail.poster))}
            />
            {manifest.thumbnail.webm ? (
              <video
                ref={videoRef}
                muted
                loop={loop}
                playsInline
                preload="none"
                aria-hidden="true"
                data-card-film
                className={cn("absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 data-on:opacity-100", posterFit(manifest.thumbnail.poster))}
              />
            ) : null}
            <button
              type="button"
              onClick={() => {
                pause();
                setLive(true);
              }}
              className="absolute inset-0 flex items-end justify-center pb-5"
              aria-label={`${t("templates.tryDemo")}: ${manifest.name[locale]}`}
            >
              <span className="flex items-center gap-2 rounded-full bg-cream/90 px-3.5 py-2 text-[13px] font-semibold text-forest shadow-[0_8px_24px_-12px_rgba(0,0,0,0.5)] backdrop-blur transition-colors group-hover:bg-cream">
                <Play className="size-3 fill-current" />
                {t("templates.tryDemo")}
              </span>
            </button>
          </>
        )}
        {/* The owner, 23 Nov 2026: "i dont think we should write this on the templates, as it makes it look like not an impulse buy anymore and seems expensive". A gift that costs something says nothing here; the one that is free says so. */}
        {free ? (
          <span data-card-free className="pointer-events-none absolute top-3 left-3 rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-forest backdrop-blur">
            {t("common.free")}
          </span>
        ) : null}
        {/* A word in the badge's place (the footer page's "The one you got"); off once the demo runs, like the badge. */}
        {marker && !live ? (
          <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-coral px-2.5 py-1 text-[11px] font-semibold tracking-wide text-paper shadow-[0_6px_16px_-8px_rgba(0,0,0,0.5)]">{marker}</span>
        ) : null}
        {/* Off once the live demo runs: it sits where every template draws its mute button. */}
        {badge && !marker && !live ? (
          <span className={cn("pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide shadow-[0_6px_16px_-8px_rgba(0,0,0,0.5)]", badge === "popular" ? "bg-blush text-forest" : "bg-[#B23A5E] text-white")}>
            {badge === "popular" ? (
              <svg viewBox="0 0 24 24" className="size-3" aria-hidden="true">
                <path d="M12 21s-7.6-4.7-9.7-9.3C.9 8.4 2.7 4.6 6.4 4.6c2 0 3.6 1.1 5.6 3.3 2-2.2 3.6-3.3 5.6-3.3 3.7 0 5.5 3.8 4.1 7.1C19.6 16.3 12 21 12 21Z" fill="currentColor" />
              </svg>
            ) : null}
            {t(`templates.badge.${badge}`)}
          </span>
        ) : null}
      </div>
      <div className="mt-4 flex flex-1 flex-col px-0.5">
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex min-w-0 items-baseline gap-3">
            <span className="text-mono-meta shrink-0 text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
            <h3 className="font-display text-[1.35rem] leading-tight text-balance">{manifest.name[locale]}</h3>
          </div>
          <span className="text-mono-meta shrink-0 text-ink-soft">{free ? t("templates.priceFree") : t("templates.priceOnce", { price })}</span>
        </div>
        {/* Never cut ("…", walk-front-15): three lines' room, a longer tagline takes a fourth, and the buttons below sit level along a row of cards whatever their lines do (the card fills its row's height, the buttons keep to its foot). */}
        <p data-card-line className="mt-1 min-h-[3lh] text-sm text-muted-foreground">{manifest.tagline[locale]}</p>
        <div className="mt-auto flex items-center gap-4 pt-3">
          {/* Not prefetched: the editor is rendered per visit, so each card on screen asked the server twice for a page most visitors never open, and the tap asks for it again anyway. The other cards' links to it are the same. */}
          <Link href={`/create/${manifest.slug}${linkQuery}`} prefetch={false} className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-forest px-4 text-sm font-medium text-cream transition-colors hover:bg-forest-raised sm:flex-none">
            {t("templates.makeThis")}
            <ArrowRight className="size-3.5" />
          </Link>
          {/* 44px to a thumb, pulled back into the 40px row by its negative margin, so nothing moves. */}
          <Link href={`/templates/${manifest.slug}${linkQuery}`} className="-my-2.5 inline-flex min-h-11 shrink-0 items-center gap-1 py-2.5 text-sm font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline">
            {t("templates.details")}
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TEMPLATE_GUIDES } from "@/content/template-guides";
import type { GiftData, GiftPhoto } from "@/lib/gift/schema";
import { TEMPLATE_MANIFESTS } from "@/templates/manifests";
import { DEMO_PHOTOS } from "@/templates/_shared/demo-photos";
import { edgeCase } from "@/templates/_shared/e2e/edge-cases";
import { Print } from "@/templates/_shared/holiday/page";
import { PhotoStack } from "@/templates/_shared/holiday/stack";
import { template as cookie } from "@/templates/fortune-cookie";
import { template as frost } from "@/templates/frosted-window";
import { template as jar } from "@/templates/jar-of-reasons";
import { template as niceList } from "@/templates/nice-list";
import { template as bomb } from "@/templates/sticker-bomb";
import type { TemplateModule } from "@/templates/types";
import { template as unwrapped } from "@/templates/unwrapped";
import { template as wishbone } from "@/templates/wishbone";

/**
 * Photo captions. The editor puts a caption box under every photo, and a template's page lists
 * "Photo captions" when its manifest says `captions: true`. Until 16 Dec 2026 three gifts that said
 * so took the captions and never drew them: Jar of Reasons, Fortune Cookie and Sticker Bomb. A
 * sender captioned every photo in her jar and found none of them in the gift.
 */
const ROOT = "src/templates";

/** A template's own code: not its manifest, its demo gift or its editor labels, which never draw anything. */
function ownSource(slug: string): string {
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) && !/^(manifest|demo-data|field-meta|schema|index)\.ts$/.test(e.name) ? [join(dir, e.name)] : []));
  return files(join(ROOT, slug))
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");
}

/** The shared pieces that draw a photo with its caption, for a template that hands its photos to one. */
const SHARED_PRINTS = [
  { from: "_shared/holiday/page", name: "Print" },
  { from: "_shared/holiday/stack", name: "PhotoStack" },
];

/** Whether code that shows photos ever reads their captions: itself, or by drawing them with a shared print. */
function readsCaptions(source: string): boolean {
  if (/\.caption\b/.test(source)) return true;
  return SHARED_PRINTS.some(({ from, name }) => new RegExp(`import \\{[^}]*\\b${name}\\b[^}]*\\} from "[./]*${from}"`).test(source) && new RegExp(`<${name}\\b`).test(source));
}

const pool = Object.values(DEMO_PHOTOS) as GiftPhoto[];
const photos = (captions: (string | undefined)[]): GiftPhoto[] => captions.map((caption, i) => ({ ...pool[i % pool.length], id: `c${i}`, caption }));
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
/** The captions drawn, in order: each sits in an element marked `data-caption`. */
const drawn = (markup: string) => [...markup.matchAll(/<[a-z]+ [^>]*data-caption=""[^>]*>(.*?)<\/(?:div|p|figcaption)>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));

describe("a template that offers photo captions", () => {
  const offering = TEMPLATE_MANIFESTS.filter((m) => m.features.captions);

  it("draws them: its code reads a photo's caption, or hands its photos to a shared print that does", () => {
    expect(offering.length).toBeGreaterThan(40);
    expect(offering.filter((m) => !readsCaptions(ownSource(m.slug))).map((m) => m.slug)).toEqual([]);
  });

  it("is told apart from one that shows photos and drops their captions", () => {
    expect(readsCaptions('<img src={photo.url} alt={photo.alt ?? ""} />')).toBe(false);
    expect(readsCaptions("<Caption>{photo.caption}</Caption>")).toBe(true);
    expect(readsCaptions('import { HolidayPage, Print } from "../_shared/holiday/page";\n<Print slot={slot} rot={2} />')).toBe(true);
    // Importing the page without drawing its print is not drawing a caption.
    expect(readsCaptions('import { HolidayPage } from "../_shared/holiday/page";\n<HolidayPage photo={() => null} />')).toBe(false);
  });

  it("can rely on the shared print and the shared stack: both write the caption under the picture", () => {
    const [photo] = photos(["the first coffee in the new flat"]);
    const print = renderToStaticMarkup(<Print slot={{ photo, index: 0, still: true, open: () => {} }} rot={2} />);
    expect(print).toMatch(/<figcaption[^>]*>the first coffee in the new flat<\/figcaption>/);
    const stack = renderToStaticMarkup(<PhotoStack photos={[photo]} seed={7} still label="next photo" />);
    expect(stack).toMatch(/<figcaption[^>]*>the first coffee in the new flat<\/figcaption>/);
    // and neither leaves an empty label behind for a photo without one
    expect(renderToStaticMarkup(<Print slot={{ photo: { ...photo, caption: undefined }, index: 0, still: true, open: () => {} }} rot={2} />)).not.toContain("<figcaption");
    expect(renderToStaticMarkup(<PhotoStack photos={[{ ...photo, caption: undefined }]} seed={7} still label="next photo" />)).not.toContain("<figcaption");
  });
});

describe("Jar of Reasons", () => {
  const { Template, demoData } = jar;
  // A photo for every reason, so whichever note the shuffle opens first has one.
  const gift = (locale: "en" | "es", caption: (i: number) => string | undefined): GiftData<typeof demoData.en.fields> => ({ ...demoData[locale], photos: photos(demoData[locale].fields.reasons.map((_, i) => caption(i))) });
  const html = (data: GiftData<typeof demoData.en.fields>) => renderToStaticMarkup(<Template data={data} mode="preview" />);
  /** Which reason the open note holds: the reason is the handwriting under the photo. */
  const openReason = (markup: string, reasons: string[]) => reasons.findIndex((r) => markup.includes(`>${esc(r)}</p>`));

  for (const locale of ["en", "es"] as const) {
    it(`${locale}: writes the photo's caption on the polaroid, and it is the caption of the photo that goes with that reason`, () => {
      const data = gift(locale, (i) => `Caption number ${i}`);
      const markup = html(data);
      const n = openReason(markup, data.fields.reasons);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(markup).toContain(`src="${data.photos[n].url}"`);
      expect(drawn(markup)).toEqual([`Caption number ${n}`]);
      // inside the polaroid, after the picture, before the reason
      const at = (s: string) => markup.indexOf(s);
      expect(at(`src="${data.photos[n].url}"`)).toBeLessThan(at(`Caption number ${n}`));
      expect(at(`Caption number ${n}`)).toBeLessThan(at(`>${esc(data.fields.reasons[n])}</p>`));
    });
  }

  it("keeps the demo's own captions with the demo's photos", () => {
    // The demo opens on a note without a photo; a gift of four reasons has a photo on every one.
    const data = { ...demoData.en, fields: { ...demoData.en.fields, reasons: demoData.en.fields.reasons.slice(0, 4) } };
    const markup = html(data);
    const n = openReason(markup, data.fields.reasons);
    expect(drawn(markup)).toEqual([data.photos[n].caption]);
  });

  it("draws a photo without a caption exactly as it always has: the same polaroid, no label, no taller lip", () => {
    for (const caption of [undefined, "", "   "]) {
      const data = gift("en", () => caption);
      const markup = html(data);
      const n = openReason(markup, data.fields.reasons);
      const photo = data.photos[n];
      expect(markup).toContain(`<div class="mx-auto mt-3 w-[70%] rotate-2 bg-white p-2 pb-5 shadow-md"><img src="${photo.url}" alt="${esc(photo.alt ?? "")}" class="aspect-square w-full object-cover"/></div>`);
      expect(markup).not.toContain("data-caption");
    }
  });

  /**
   * A caption makes the polaroid taller. On a phone held sideways a note with a photo was already
   * taller than the screen, held in the middle with its top and bottom out of reach, and a caption
   * would have put the reason's last line out of reach too. So a note with a caption scrolls, top
   * first (tests/e2e/photo-captions.spec.ts scrolls one). A note without a caption keeps the layout
   * it always had, to the letter.
   */
  it("lets a note with a caption scroll when it is taller than the screen, and lays out a note without one as it always was", () => {
    const HELD = '<div class="absolute inset-0 z-30 flex items-center justify-center bg-black/25 px-6"';
    const NOTE = '<div class="relative w-[min(86cqw,420px)] rounded-[4px] p-6 pt-8 text-center shadow-[0_30px_60px_-20px_rgba(0,0,0,0.5)]"';
    for (const caption of [undefined, "", "   "]) {
      const bare = html(gift("en", () => caption));
      expect(bare).toContain(HELD);
      expect(bare).toContain(NOTE);
    }
    const captioned = html(gift("en", () => "the night we missed the last tram"));
    expect(captioned).not.toContain(HELD);
    expect(captioned).toContain('<div class="absolute inset-0 z-30 flex scrollbar-none overflow-x-hidden overflow-y-auto overscroll-contain py-4 justify-center bg-black/25 px-6"');
    expect(captioned).not.toContain(NOTE);
    expect(captioned).toContain(NOTE.replace('class="relative ', 'class="relative my-auto '));
  });

  it("writes a caption as text, whatever is in it", () => {
    const data = gift("en", () => `<b>5 > 3</b> & "so" it's ours 💋`);
    expect(drawn(html(data))).toEqual([esc(`<b>5 > 3</b> & "so" it's ours 💋`)]);
  });

  it("in a jar where only some photos are captioned, the open note has its own photo's caption or none", () => {
    const odd = gift("en", (i) => (i % 2 ? `Caption number ${i}` : undefined));
    const n = openReason(html(odd), odd.fields.reasons);
    expect(drawn(html(odd))).toEqual(n % 2 ? [`Caption number ${n}`] : []);
    // and the other way round, so the same note is seen both captioned and bare
    const even = gift("en", (i) => (i % 2 ? undefined : `Caption number ${i}`));
    expect(drawn(html(even))).toEqual(n % 2 ? [] : [`Caption number ${n}`]);
  });
});

describe("Fortune Cookie", () => {
  const { Template, demoData } = cookie;
  const html = (data: GiftData<typeof demoData.en.fields>) => renderToStaticMarkup(<Template data={data} mode="preview" />);

  for (const locale of ["en", "es"] as const) {
    it(`${locale}: prints the photo's caption under the snapshot on its fortune's slip`, () => {
      const data = demoData[locale];
      const markup = html(data);
      // The editor's still frame has the first cookie open: its fortune, its photo, its caption.
      expect(markup).toContain(esc(data.fields.fortunes[0]));
      expect(markup).toContain(`src="${data.photos[0].url}"`);
      expect(drawn(markup)).toEqual([esc(data.photos[0].caption ?? "")]);
      const at = (s: string) => markup.indexOf(s);
      expect(at(`src="${data.photos[0].url}"`)).toBeLessThan(at(esc(data.photos[0].caption ?? "")));
      expect(at(esc(data.photos[0].caption ?? ""))).toBeLessThan(at(esc(data.fields.fortunes[0])));
    });
  }

  it("draws a photo without a caption exactly as it always has: the snapshot, then the fortune", () => {
    for (const caption of [undefined, "", "   "]) {
      const data = { ...demoData.en, photos: photos([caption, "second", "third"]) };
      const markup = html(data);
      expect(markup).toContain(`<img src="${data.photos[0].url}" alt="${esc(data.photos[0].alt ?? "")}" class="mx-auto mt-3 h-24 w-24 rotate-2 rounded-sm object-cover shadow-md"/><p class="mt-3 text-[clamp(1.05rem,4.8cqw,1.3rem)] leading-snug"`);
      expect(markup).not.toContain("data-caption");
    }
  });

  /**
   * A caption makes the slip taller. On a phone held sideways (a screen 342 pixels tall) a slip with a
   * long fortune already filled the screen, held in the middle, and a caption would have put its number
   * and the way to close it off both ends. So a slip with a caption scrolls, top first, as the jar's note
   * does (tests/e2e/photo-captions.spec.ts scrolls one). A slip without a caption keeps the layout it
   * always had, to the letter.
   */
  it("lets a slip with a caption scroll when it is taller than the screen, and lays out a slip without one as it always was", () => {
    const HELD = '<div class="absolute inset-0 z-30 flex items-center justify-center bg-black/35 px-6"';
    const SLIP = '<div class="relative w-[min(88cqw,420px)] bg-[#fbf6e9] px-6 py-5 text-center text-[#2a2420] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]"';
    for (const caption of [undefined, "", "   "]) {
      const bare = html({ ...demoData.en, photos: photos([caption, "second", "third"]) });
      expect(bare).toContain(HELD);
      expect(bare).toContain(SLIP);
    }
    const captioned = html({ ...demoData.en, photos: photos(["the night we missed the last tram", undefined, undefined]) });
    expect(captioned).not.toContain(HELD);
    expect(captioned).toContain('<div class="absolute inset-0 z-30 flex scrollbar-none overflow-x-hidden overflow-y-auto overscroll-contain py-4 justify-center bg-black/35 px-6"');
    expect(captioned).not.toContain(SLIP);
    expect(captioned).toContain(SLIP.replace('class="relative ', 'class="relative my-auto '));
  });

  it("writes a caption as text, whatever is in it", () => {
    const data = { ...demoData.en, photos: photos([`<b>5 > 3</b> & "so" it's ours 💋`]) };
    expect(drawn(html(data))).toEqual([esc(`<b>5 > 3</b> & "so" it's ours 💋`)]);
  });
});

describe("Sticker Bomb", () => {
  const { Template, demoData } = bomb;
  const html = (data: GiftData<typeof demoData.en.fields>) => renderToStaticMarkup(<Template data={data} mode="preview" />);
  const BARE = (photo: GiftPhoto) =>
    `<div class="bg-[#FFFDF8] p-[calc(1.4*var(--p))] pb-[calc(4.6*var(--p))] shadow-[0_calc(1*var(--p))_calc(2.2*var(--p))_rgba(20,10,15,.45)]"><div class="aspect-square overflow-hidden bg-[#1A1716]"><img src="${photo.url}" alt="" draggable="false" class="h-full w-full object-cover"/></div></div>`;

  for (const locale of ["en", "es"] as const) {
    it(`${locale}: writes each photo's caption on its own polaroid sticker`, () => {
      const data = demoData[locale];
      const markup = html(data);
      // The editor's still frame has the whole page bombed: every photo is on it.
      expect(drawn(markup)).toEqual(data.photos.map((p) => esc(p.caption ?? "")));
      for (const photo of data.photos) {
        const at = markup.indexOf(`src="${photo.url}"`);
        const next = markup.indexOf("data-slapped=", at);
        expect(markup.slice(at, next)).toContain(esc(photo.caption ?? ""));
      }
    });
  }

  it("draws a photo without a caption exactly as it always has, beside ones that have one", () => {
    const data = { ...demoData.en, photos: photos(["first", undefined, "", "   ", "fifth", undefined]) };
    const markup = html(data);
    expect(drawn(markup)).toEqual(["first", "fifth"]);
    for (const i of [1, 2, 3, 5]) expect(markup).toContain(BARE(data.photos[i]));
    for (const i of [0, 4]) expect(markup).not.toContain(BARE(data.photos[i]));
  });

  /**
   * A sticker stands with its middle under the finger and may hang over the edge of the page or lie
   * under the counter at its foot: that is the gift. A caption may not: it is in sight when its photo
   * lands. A polaroid with a caption stands in a column as tall as the page: its picture where it
   * would stand without the caption, its lip growing down from there, a spacer above that gives way
   * near the foot of the page, room kept under it for the counter, and a hold on either side
   * (tests/e2e/photo-captions.spec.ts taps one at each edge). A long caption makes a tall polaroid,
   * and a turn swings the ends of a tall one out past its own width: half its height times the sine
   * of the turn. The hold at the side covers the first 4 of that, and what is over it moves the
   * polaroid in from the side it stands near, by a share of its own height that the browser works out.
   * Every other sticker, a polaroid without a caption among them, stands as it always has, to the letter.
   */
  it("keeps a polaroid with a caption on the page, and stands every other sticker as it always stood", () => {
    const data = { ...demoData.en, photos: photos(["first", undefined, "third"]) };
    const markup = html(data);
    const spots = [...markup.matchAll(/<div class="([^"]*)" data-slapped="(\d+)" style="([^"]*)">/g)].map((m) => ({ cls: m[1], style: m[3] }));
    expect(spots).toHaveLength(12);
    const free = spots.filter((s) => s.cls === "pointer-events-none absolute");
    const held = spots.filter((s) => s.cls === "relative flex-none");
    expect(free).toHaveLength(10);
    expect(held).toHaveLength(2);
    for (const s of free) expect(s.style).toMatch(/^left:[\d.]+%;top:[\d.]+%;z-index:\d+;translate:-50% -50%$/);
    // The plain polaroid's top, as a margin where it is above the page and as the spacer where it is on it.
    const LEAD = String.raw`calc\([\d.]+cqh - [\d.]+ \* var\(--p\)\)`;
    // The room between a polaroid's hold and one side of the page: the two sides' shares of the width add up to all of it.
    const ROOM = String.raw`max\(0px, ([\d.]+)cqw - [\d.]+ \* var\(--p\)\)`;
    const turned = [...markup.matchAll(/<div class="relative flex-none" data-slapped="\d+" style="([^"]*)"><div class="relative[^"]*" style="([^"]*)"/g)];
    expect(turned).toHaveLength(2);
    for (const [, spot, sticker] of turned) {
      // The sticker's own turn, as it is drawn, with the 2.2 degrees every sticker rocks once the page
      // is full (`sb-jiggle`), and the swing that gives each half of its height.
      const turn = Number(/rotate\((-?[\d.]+)deg\)/.exec(sticker)?.[1] ?? 0);
      const sway = Math.round(Math.sin(((Math.abs(turn) + 2.2) * Math.PI) / 180) * 5000) / 100;
      const over = String.raw`${String(sway).replace(".", "\\.")}% - 4 \* var\(--p\)`;
      const inward = new RegExp(String.raw`^margin-top:min\(0px, ${LEAD}\);transform:rotate\(-90deg\) translateY\(calc\(max\(0px, ${over} - ${ROOM}\) - max\(0px, ${over} - ${ROOM}\)\)\) rotate\(90deg\)$`).exec(spot);
      expect(inward, spot).not.toBeNull();
      expect(Number(inward![1]) + Number(inward![2])).toBeCloseTo(100, 1);
    }
    // The rock the swing allows for is the one the stickers are given.
    expect(readFileSync(join(ROOT, "sticker-bomb/art.tsx"), "utf8")).toContain("@keyframes sb-jiggle { 0%,100% { rotate: 0deg } 25% { rotate: -2.2deg } 75% { rotate: 2.2deg } }");
    const column = new RegExp(String.raw`<div class="pointer-events-none absolute inset-y-0 flex flex-col" style="left:clamp\(calc\([\d.]+ \* var\(--p\)\), [\d.]+%, calc\(100% - [\d.]+ \* var\(--p\)\)\);padding-bottom:calc\(max\(2\.4cqh, env\(safe-area-inset-bottom\)\) \+ 13 \* var\(--k\) \+ 8px \+ 2\.5 \* var\(--p\)\);z-index:\d+;translate:-50% 0"><span aria-hidden="true" class="min-h-0 shrink" style="flex-basis:max\(0px, ${LEAD}\)"></span><div class="relative flex-none" data-slapped=`, "g");
    expect(markup.match(column)).toHaveLength(2);
  });

  it("writes a caption as text, whatever is in it", () => {
    const data = { ...demoData.en, photos: photos([`<b>5 > 3</b> & "so" it's ours 💋`]) };
    expect(drawn(html(data))).toEqual([esc(`<b>5 > 3</b> & "so" it's ours 💋`)]);
  });
});

/**
 * A caption is shown whole. On 16 Dec 2026 the Nice List's own demo caption ("exhibit b: candles nobody
 * was allowed to blow out") stood cut after two lines, the top of a third showing under them, and the
 * owner's word for it was "awful". In these seven gifts the frame gives way, not the words: the lip under
 * the picture is as tall as the caption's lines. (tests/e2e/photo-captions.spec.ts measures it in a browser.)
 */
describe("a caption is never cut", () => {
  // The longest the editor allows: 140 letters, in both languages.
  const LONG = {
    en: "Lisbon, the night we missed the last tram and walked home, past a bakery that was already baking. You said it smelled like a very good year.",
    es: "Lisboa, la noche que perdimos el último tranvía y volvimos andando por delante de la panadería que ya horneaba. Dijiste que olía a buen año.",
  };
  /** Anything that would hold the words to a number of lines or a width, or hide what does not fit. */
  const CUTS = /(^|\s)(line-clamp-(?!none)\S+|truncate|text-ellipsis|whitespace-nowrap|overflow-hidden|overflow-clip)(\s|$)/;
  /** The class of the element a caption's words stand in, and of the element round that one. */
  function holders(markup: string, caption: string): { own: string; parent: string } {
    const at = markup.indexOf(`>${esc(caption)}<`);
    expect(at, "the whole caption is in the markup").toBeGreaterThan(0);
    const open = markup.lastIndexOf("<", at);
    const own = /class="([^"]*)"/.exec(markup.slice(open, at + 1))?.[1] ?? "";
    // The nearest tag before it that is still open: the one it sits in.
    let depth = 0;
    let parent = "";
    for (const m of [...markup.slice(0, open).matchAll(/<(\/)?([a-z0-9]+)((?:"[^"]*"|[^>"])*?)(\/)?>/g)].reverse()) {
      if (m[4] || /^(img|br|hr|input|meta|link)$/.test(m[2])) continue;
      if (m[1]) depth++;
      else if (depth) depth--;
      else {
        parent = /class="([^"]*)"/.exec(m[3])?.[1] ?? "";
        break;
      }
    }
    return { own, parent };
  }

  it("has the full 140 letters to work with", () => {
    expect(LONG.en).toHaveLength(140);
    expect(LONG.es).toHaveLength(140);
  });

  for (const locale of ["en", "es"] as const) {
    it(`${locale}: the shared holiday print and stack put no limit on its lines`, () => {
      const [photo] = photos([LONG[locale]]);
      for (const markup of [renderToStaticMarkup(<Print slot={{ photo, index: 0, still: true, open: () => {} }} rot={2} />), renderToStaticMarkup(<PhotoStack photos={[photo]} seed={7} still label="next photo" />)]) {
        const { own } = holders(markup, LONG[locale]);
        expect(own).not.toMatch(CUTS);
        // In the page's flow, so the paper is as tall as the words: a caption laid over a fixed lip cannot make it taller.
        expect(own).not.toMatch(/(^|\s)absolute(\s|$)/);
      }
    });

    it(`${locale}: Jar of Reasons, Fortune Cookie and Sticker Bomb put no limit on its lines`, () => {
      const jarData = { ...jar.demoData[locale], photos: photos(jar.demoData[locale].fields.reasons.map(() => LONG[locale])) };
      const cookieData = { ...cookie.demoData[locale], photos: photos([LONG[locale]]) };
      const bombData = { ...bomb.demoData[locale], photos: photos([LONG[locale]]) };
      const markups = [renderToStaticMarkup(<jar.Template data={jarData} mode="preview" />), renderToStaticMarkup(<cookie.Template data={cookieData} mode="preview" />), renderToStaticMarkup(<bomb.Template data={bombData} mode="preview" />)];
      for (const markup of markups) {
        expect(drawn(markup)).toEqual([esc(LONG[locale])]);
        const { own, parent } = holders(markup, LONG[locale]);
        expect(own).not.toMatch(CUTS);
        expect(parent).not.toMatch(CUTS);
      }
    });
  }

  it("leaves a print without a caption exactly as it was: the same paper, the same lip", () => {
    const [photo] = photos([undefined]);
    expect(renderToStaticMarkup(<Print slot={{ photo, index: 0, still: true, open: () => {} }} rot={2} />)).toContain('<div class="relative px-[5.5%] pt-[5.5%] pb-[24%]"');
    expect(renderToStaticMarkup(<PhotoStack photos={[photo]} seed={7} still label="next photo" />)).toContain('<div class="h-full bg-[#fffdf8] px-[5.5%] pt-[5.5%]"');
  });
});

/**
 * A caption is optional. On 17 Dec 2026 the owner asked for exactly this to hold: a photo nobody captioned
 * must break nothing and show nothing. "Nothing" is whatever a sender can leave in the box: never touched,
 * typed in and emptied, or only spaces. In these seven gifts such a photo is drawn as it always was.
 */
describe("a photo without a caption", () => {
  const NONE = [undefined, "", "   ", " \n "];
  const figcaptions = (markup: string) => [...markup.matchAll(/<figcaption[^>]*>(.*?)<\/figcaption>/g)].map((m) => m[1]);

  it("is a bare print in the shared holiday print and stack: the paper and the lip of always, and no label", () => {
    for (const caption of NONE) {
      const [photo] = photos([caption]);
      const print = renderToStaticMarkup(<Print slot={{ photo, index: 0, still: true, open: () => {} }} rot={2} />);
      expect(print).toContain('<div class="relative px-[5.5%] pt-[5.5%] pb-[24%]"');
      expect(print).not.toContain("<figcaption");
      const stack = renderToStaticMarkup(<PhotoStack photos={[photo]} seed={7} still label="next photo" />);
      expect(stack).toContain('<div class="h-full bg-[#fffdf8] px-[5.5%] pt-[5.5%]"');
      expect(stack).not.toContain("<figcaption");
    }
  });

  // Captioned and bare photos in one gift: the first and the fifth have words, the rest every kind of nothing.
  const MIXED = ["the first one", undefined, "", "   ", "the fifth one", " \n "];
  function mixed<F>(mod: TemplateModule<F>, locale: "en" | "es") {
    const data: GiftData<F> = { ...mod.demoData[locale], photos: photos(MIXED) };
    return { data, markup: renderToStaticMarkup(<mod.Template data={data} mode="preview" />) };
  }

  for (const locale of ["en", "es"] as const) {
    it(`${locale}: the four holiday gifts write the captions there are and leave the other photos bare`, () => {
      for (const { data, markup } of [mixed(frost, locale), mixed(niceList, locale), mixed(unwrapped, locale), mixed(wishbone, locale)]) {
        // every photo is in the gift, captioned or not
        for (const photo of data.photos) expect(markup).toContain(`src="${photo.url}"`);
        expect(figcaptions(markup)).toEqual(["the first one", "the fifth one"]);
        expect(markup).not.toMatch(/>\s*(undefined|null)\s*</);
      }
    });

    it(`${locale}: Sticker Bomb does the same on its polaroid stickers`, () => {
      const { data, markup } = mixed(bomb, locale);
      for (const photo of data.photos) expect(markup).toContain(`src="${photo.url}"`);
      expect(drawn(markup)).toEqual(["the first one", "the fifth one"]);
      expect(markup).not.toMatch(/>\s*(undefined|null)\s*</);
    });
  }

  it("has test gifts for it: the demo with no captions, and with a caption on every other photo only", () => {
    for (const mod of [jar, cookie, bomb, frost, niceList, unwrapped, wishbone] as unknown as TemplateModule[]) {
      const demo = mod.demoData.en;
      expect(demo.photos.length, mod.manifest.slug).toBeGreaterThan(1);
      const bare = edgeCase(mod, "en", "bare");
      expect(bare?.photos.map((p) => p.url)).toEqual(demo.photos.map((p) => p.url));
      expect(bare?.photos.every((p) => p.caption === undefined)).toBe(true);
      const some = edgeCase(mod, "en", "some");
      expect(some?.photos.map((p) => p.url)).toEqual(demo.photos.map((p) => p.url));
      expect(some?.photos.map((p) => Boolean(p.caption?.trim()))).toEqual(demo.photos.map((p, i) => i % 2 === 0 && Boolean(p.caption?.trim())));
    }
  });
});

/**
 * Frosted Window's photos are a stack: one fixed shape, the prints laid over each other in it. The lip
 * of a print holds three lines of a caption. One that sets in more (Chinese, a row of emoji, capitals)
 * made its print taller than the shape, so its paper came down over the "1 / 3" under the stack, and
 * its last line showed under whichever shorter print lay on top (the independent review of 17 Dec 2026).
 * The stack is now as tall as its tallest print (tests/e2e/photo-captions.spec.ts measures it).
 */
describe("the photo stack is as tall as its tallest print", () => {
  const stack = (captions: (string | undefined)[]) => renderToStaticMarkup(<PhotoStack photos={photos(captions)} seed={7} still label="next photo" />);

  it("lays an unseen copy of every captioned print in the stack's own flow, set exactly as the caption is set", () => {
    const markup = stack(["one", undefined, "   ", "four"]);
    // the copies come first in the stack, out of sight and out of a screen reader's way
    const copies = /<div class="relative mx-auto w-\[74%\]" style="aspect-ratio:1 \/ 1\.2"><div aria-hidden="true" class="invisible grid">(.*?)<\/div><figure/.exec(markup)?.[1] ?? "";
    const copy = [...copies.matchAll(/<div class="col-start-1 row-start-1 px-\[5\.5%\] pt-\[5\.5%\]"><div class="aspect-square w-full"><\/div><div class="([^"]*)" style="([^"]*)">(.*?)<\/div><\/div>/g)];
    // one for each caption, none for a print without
    expect(copy.map((m) => m[3])).toEqual(["one", "four"]);
    const own = [...markup.matchAll(/<figcaption class="([^"]*)" style="([^"]*)">(.*?)<\/figcaption>/g)];
    expect(own.map((m) => m[3])).toEqual(["one", "four"]);
    for (const [i, m] of copy.entries()) {
      // the same box and the same pen, so the same lines: only the ink is left out
      expect(m[1]).toBe(own[i][1]);
      expect(`${m[2]};color:#3a2410`).toBe(own[i][2]);
    }
    // and the copy's paper has the print's own edges: the same share of the width at the sides and the top
    expect(markup).toContain('<div class="min-h-full bg-[#fffdf8] px-[5.5%] pt-[5.5%]"');
  });

  it("has no copies in a stack without a caption: that stack is as it always was", () => {
    for (const caption of [undefined, "", "   "]) {
      const markup = stack([caption, caption, caption]);
      expect(markup).not.toContain("invisible");
      expect(markup).toContain('<div class="relative mx-auto w-[74%]" style="aspect-ratio:1 / 1.2"><figure class="absolute inset-0 m-0"');
    }
  });
});

describe("the tallest captions", () => {
  it("has a test gift for them: 140 capitals behind a tag too long for a line, 140 Chinese characters, the 70 emoji a caption holds", () => {
    for (const mod of [jar, cookie, bomb, frost, niceList, unwrapped, wishbone] as unknown as TemplateModule[]) {
      const demo = mod.demoData.en;
      const tall = edgeCase(mod, "en", "tall");
      expect(tall?.photos.map((p) => p.url)).toEqual(demo.photos.map((p) => p.url));
      const captions = tall!.photos.map((p) => p.caption ?? "");
      expect(captions.length, mod.manifest.slug).toBeGreaterThan(2);
      // each at the limit the editor and the schema hold a caption to
      for (const caption of captions) expect(caption, caption).toHaveLength(140);
      // The first is on the one photo some checks look at: capitals, and a run of 55 letters with no space in it.
      expect(captions[0]).toBe(captions[0].toUpperCase());
      expect(Math.max(...captions[0].split(/\s/).map((word) => word.length))).toBe(55);
      expect(captions[1]).toMatch(/^\p{Script=Han}/u);
      expect([...captions[2]]).toHaveLength(70);
    }
  });

  /**
   * A word longer than a line stays on its lip only because the caption may be broken anywhere. Take
   * that off any of the five places a caption is drawn and a hashtag runs out of the white and is cut
   * at the gift's edge (tests/e2e/photo-captions.spec.ts measures the tag above in a browser).
   */
  it("every caption may be broken anywhere, so a word longer than a line stays on its lip", () => {
    const [tag] = edgeCase(jar as unknown as TemplateModule, "en", "tall")!.photos.map((p) => p.caption ?? "");
    const [photo] = photos([tag]);
    const jarData = { ...jar.demoData.en, photos: photos(jar.demoData.en.fields.reasons.map(() => tag)) };
    const markups = [
      renderToStaticMarkup(<jar.Template data={jarData} mode="preview" />),
      renderToStaticMarkup(<cookie.Template data={{ ...cookie.demoData.en, photos: [photo] }} mode="preview" />),
      renderToStaticMarkup(<bomb.Template data={{ ...bomb.demoData.en, photos: [photo] }} mode="preview" />),
      renderToStaticMarkup(<Print slot={{ photo, index: 0, still: true, open: () => {} }} rot={2} />),
      renderToStaticMarkup(<PhotoStack photos={[photo]} seed={7} still label="next photo" />),
    ];
    for (const markup of markups) {
      // every element the tag is written in: the caption itself, and in the stack its unseen copy too
      const written = [...markup.matchAll(new RegExp(`<[a-z]+ [^>]*class="([^"]*)"[^>]*>${tag}<`, "g"))].map((m) => m[1]);
      expect(written.length).toBeGreaterThan(0);
      for (const classes of written) expect(classes.split(" ")).toContain("[overflow-wrap:anywhere]");
    }
  });
});

/**
 * Tailwind finds a class by reading the source as text, and one that stands flush against `${` is not
 * found. On 17 Dec 2026 the jar's note was written `...rgba(0,0,0,0.5)]${caption ? " my-auto" : ""}`:
 * its shadow was still in the stylesheet only because another gift spells the same class.
 */
describe("every class these gifts are drawn with can be found by Tailwind", () => {
  it("none stands flush against an interpolation", () => {
    for (const file of ["jar-of-reasons/Template.tsx", "fortune-cookie/Template.tsx", "sticker-bomb/Template.tsx", "_shared/holiday/page.tsx", "_shared/holiday/stack.tsx"]) {
      const source = readFileSync(join(ROOT, file), "utf8");
      const written = [...source.matchAll(/className=\{`([^`]*)`\}/g)].map((m) => m[1]);
      expect(written.length, file).toBeGreaterThan(0);
      for (const classes of written) expect(classes, file).not.toMatch(/\S\$\{|\}\S/);
    }
  });
});

/**
 * What a gift's own page says about captions (src/content/template-guides.ts: the cards and the questions
 * on /templates/<slug>, which also go out as the page's FAQ data). The Jar's said, in both languages, that
 * a photo "shows on its note without its caption": true until 17 Dec 2026, when the gift began to draw it.
 * The filming script of the Jar read a note's words by their place among the note's lines, where the
 * caption now stands.
 */
describe("what is written about these gifts says what they do", () => {
  const SEVEN = ["jar-of-reasons", "fortune-cookie", "sticker-bomb", "frosted-window", "nice-list", "unwrapped", "wishbone"];

  it("no page of the seven says a caption is left out", () => {
    for (const slug of SEVEN) {
      for (const locale of ["en", "es"] as const) {
        const guide = TEMPLATE_GUIDES[slug]?.[locale];
        expect(guide, `${slug} ${locale}`).toBeDefined();
        const said = [...guide.ideas.items.flatMap((item) => [item.heading, item.how]), ...guide.faq.flatMap((f) => [f.q, f.a])];
        for (const line of said) expect(line, `${slug} ${locale}`).not.toMatch(/without (its|a|the|any) captions?|captions? (won’t|won't|will not|do not|does not|don’t|doesn’t|are not|is not|isn’t|aren’t) (show|appear|drawn)|sin (su|sus|el|ningún) pies?\b|pies? (de foto )?no (sale|salen|se ve|se ven|aparece|aparecen)/i);
      }
    }
  });

  it("the Jar's page says where a photo's caption goes", () => {
    const answer = (locale: "en" | "es", question: RegExp) => TEMPLATE_GUIDES["jar-of-reasons"][locale].faq.find((f) => question.test(f.q))?.a ?? "";
    expect(answer("en", /which notes get a photo/i)).toMatch(/with its caption written under it if you gave it one\.$/);
    expect(answer("es", /qué notas llevan foto/i)).toMatch(/con su pie escrito debajo si le pusiste uno\.$/);
  });

  it("the Jar's filming script reads a note's reason, not the caption that now stands before it", () => {
    const script = readFileSync("scripts/lib/choreo/jar-of-reasons.mjs", "utf8");
    // Held to what it means, not to the line: CI skips pushes that only change the filming scripts
    // (paths-ignore in .github/workflows/ci.yml), so a reworded line would fail the next push instead.
    expect(script).toMatch(/\.z-30 p:not\(\[data-caption\]\)/);
    // The order it counts on: the note's number, the polaroid with its caption, then the reason.
    const data = { ...jar.demoData.en, photos: photos(jar.demoData.en.fields.reasons.map(() => "On the pier")) };
    const markup = renderToStaticMarkup(<jar.Template data={data} mode="preview" />);
    const note = markup.slice(markup.indexOf("z-30"));
    const lines = [...note.matchAll(/<p ([^>]*)>([^<]*)</g)].map((m) => ({ caption: m[1].includes("data-caption"), text: m[2] }));
    expect(lines[0].text).toMatch(/^#\d+$/);
    expect(lines[1]).toEqual({ caption: true, text: "On the pier" });
    // (the markup writes an apostrophe as &#x27;)
    expect(data.fields.reasons).toContain(lines.filter((line) => !line.caption)[1].text.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
  });
});

describe("the longest captions, as a sender writes them", () => {
  it("has a test gift for it in both languages: each demo photo with a sentence of all 140 letters", () => {
    for (const mod of [jar, cookie, bomb, frost, niceList, unwrapped, wishbone] as unknown as TemplateModule[]) {
      const said: Record<string, string[]> = {};
      for (const locale of ["en", "es"] as const) {
        const demo = mod.demoData[locale];
        const wordy = edgeCase(mod, locale, "wordy");
        expect(wordy?.photos.map((p) => p.url)).toEqual(demo.photos.map((p) => p.url));
        const captions = wordy!.photos.map((p) => p.caption ?? "");
        for (const caption of captions) expect(caption, caption).toHaveLength(140);
        // a sentence each, not one said over and over
        expect(new Set(captions).size).toBe(captions.length);
        for (const caption of captions) expect(caption).not.toMatch(/(.{12,})\1/);
        said[locale] = captions;
      }
      // in the gift's own language
      for (const [i, caption] of said.es.entries()) expect(caption).not.toBe(said.en[i]);
    }
  });
});

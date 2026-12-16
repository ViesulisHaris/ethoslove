import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { FREE_NOTE_MAX_CHARS } from "@/lib/gift/free-tier";
import type { GiftLocale } from "@/lib/gift/schema";
import { getManifest, listManifests } from "@/templates/manifests";
import { pricingGifts } from "@/components/pricing/free-gifts";

type Question = { q: string; a: string };

/**
 * The front page's five questions, with one gift's price in the currency the visitor pays in. The
 * same list feeds the row people open and the FAQPage data machines read, so the two can't drift
 * apart.
 *
 * Why they are here (16 Dec 2026): asked for a digital gift to send today, ChatGPT recommended the
 * two rivals whose front pages state what they are, a price and "opens in the browser" in plain
 * words, and read ours without using it.
 *
 * What is free follows the free tier's switch, as /pricing does (components/pricing/free-gifts.ts):
 * the sentence about The Letter's free note is there only while the note is the free version. The
 * rest holds whichever way the switch is; the detail stays on /pricing.
 */
export async function homeQuestions(price: string, locale: GiftLocale): Promise<Question[]> {
  const t = await getTranslations("platform.questions");
  const letter = getManifest("the-letter");
  const gifts = pricingGifts(listManifests());
  const free = letter && gifts.note && gifts.free.includes(letter) ? ` ${t("freeNote", { name: letter.name[locale], chars: FREE_NOTE_MAX_CHARS })}` : "";
  return (t.raw("items") as Question[]).map(({ q, a }) => ({ q, a: a.replace("{price}", price).replace("{free}", free) }));
}

/**
 * The questions as one closed row under the games, on the same paper. One row and one word, because
 * the front page reads in 300 words (tests/e2e/home-words.spec.ts) and the Spanish one stands at
 * exactly that. A native <details>: every question and answer is in the HTML as served, for a search
 * engine or an assistant that never opens anything (components/shared/faq-list.tsx says why).
 */
export async function HomeQuestions({ items }: { items: Question[] }) {
  const t = await getTranslations("platform.questions");
  return (
    <section data-testid="home-questions" className="bg-paper pb-16 lg:pb-24">
      <div className="container-x">
        <details className="group border-y border-line">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-left font-display text-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
            {t("title")}
            <Plus aria-hidden="true" className="size-5 shrink-0 text-ink-soft transition-transform duration-200 group-open:rotate-45" strokeWidth={1.6} />
          </summary>
          <dl className="grid gap-x-16 gap-y-8 pt-3 pb-10 md:grid-cols-2">
            {items.map((item) => (
              <div key={item.q}>
                <dt className="font-display text-lg">{item.q}</dt>
                <dd className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink-soft">{item.a}</dd>
              </div>
            ))}
          </dl>
        </details>
      </div>
    </section>
  );
}

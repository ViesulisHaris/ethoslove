import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SITE } from "@/config/site";
import { BLOG_POSTS, getPost, postContent, postLocales, postModified, relatedPosts } from "@/content/blog";
import { plainText, postSections, readingMinutes } from "@/content/blog/text";
import { BLOG_AUTHOR, authorNode, blogPostingNode, breadcrumbNode, faqNode, localizedUrl, ogImageUrl, organizationNode, pageMetadata } from "@/lib/seo";
import { getManifest } from "@/templates/manifests";
import { chargedCurrency } from "@/lib/pricing/products";
import { JsonLd } from "@/components/shared/json-ld";
import { PostBody } from "@/components/blog/post-body";
import { PostCard } from "@/components/blog/post-card";
import { RichText } from "@/components/blog/rich-text";
import { FinalCta } from "@/components/marketing/home/final-cta";
import { LetterSlot } from "@/components/date-letter/letter-slot";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Omit<PageProps<"/[currency]/[locale]/blog/[slug]">, "searchParams">): Promise<Metadata> {
  const { currency, locale, slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const { content, translated } = postContent(post, locale, chargedCurrency(currency));
  // A post not yet in Spanish shows its English text at /es/blog/…, so that URL is a copy: it
  // points search engines at the English page and stays out of the index.
  const meta = pageMetadata({
    locale: translated ? locale : "en",
    path: `/blog/${post.slug}`,
    title: content.title,
    description: content.description,
    image: ogImageUrl(translated ? locale : "en", post.templates[0]),
    locales: postLocales(post),
    article: { publishedTime: post.published, modifiedTime: postModified(post), authors: [BLOG_AUTHOR] },
  });
  return translated ? meta : { ...meta, robots: { index: false, follow: true } };
}

export default async function BlogPostPage({ params }: PageProps<"/[currency]/[locale]/blog/[slug]">) {
  const { currency, locale, slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  const format = await getFormatter();
  // Prices a post names are in the currency the visitor is charged in, as on every other page.
  const { content, locale: contentLocale, translated } = postContent(post, locale, chargedCurrency(currency));
  const path = `/blog/${post.slug}`;
  const lead = getManifest(post.templates[0] ?? "");
  const related = relatedPosts(post);
  const sections = postSections(content.body);

  return (
    <>
      <JsonLd
        nodes={[
          organizationNode(),
          authorNode(contentLocale),
          blogPostingNode({
            locale: contentLocale,
            path,
            title: content.title,
            description: content.description,
            keyword: content.keyword,
            published: post.published,
            modified: postModified(post),
            image: lead?.thumbnail.poster ?? ogImageUrl(contentLocale),
          }),
          breadcrumbNode([
            { name: SITE.name, url: localizedUrl(locale) },
            { name: t("blog.eyebrow"), url: localizedUrl(locale, "/blog") },
            { name: content.title, url: localizedUrl(locale, path) },
          ]),
          faqNode(content.faq.map((f) => ({ q: f.q, a: plainText(f.a) }))),
        ]}
      />
      <article lang={contentLocale === locale ? undefined : contentLocale}>
        <header className="container-x grid gap-10 pt-10 pb-12 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end lg:gap-16">
          <div className="min-w-0">
            {/* Each part stays whole and each dot stays with the part before it (a no-break space), so
                the line breaks only after a " · ", greedily rather than in the balanced way of p's. */}
            <p className="text-eyebrow text-wrap text-ink-soft">
              <Link href="/blog" className="hover:text-ink">
                {t("blog.eyebrow")}
              </Link>
              <span aria-hidden="true">{" · "}</span>
              <Link href="/about" rel="author" className="whitespace-nowrap hover:text-ink">
                {t("blog.by", { name: BLOG_AUTHOR })}
              </Link>
              <span aria-hidden="true">{" · "}</span>
              <time dateTime={post.published} className="whitespace-nowrap">
                {format.dateTime(new Date(`${post.published}T12:00:00Z`), { dateStyle: "long" })}
              </time>
              {/* A post the SEO routine improved says so: the date readers and search engines both see. */}
              {post.updated && post.updated > post.published ? (
                <>
                  <span aria-hidden="true">{" · "}</span>
                  <span className="whitespace-nowrap">
                    {t("blog.updated")} <time dateTime={post.updated}>{format.dateTime(new Date(`${post.updated}T12:00:00Z`), { dateStyle: "long" })}</time>
                  </span>
                </>
              ) : null}
              <span aria-hidden="true">{" · "}</span>
              <span className="whitespace-nowrap">{t("blog.minutes", { minutes: readingMinutes(content) })}</span>
            </p>
            <h1 className="display-xl mt-5 max-w-3xl">{content.title}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl">
              <RichText text={content.lead} />
            </p>
            {translated ? null : (
              <p lang={locale} className="mt-5 text-sm text-ink-soft italic">
                {t("blog.englishOnly")}
              </p>
            )}
          </div>
          {lead ? (
            <Link href={`/templates/${lead.slug}`} className="group relative mx-auto block aspect-[390/600] w-52 overflow-hidden rounded-[30px] bg-ink/10 shadow-lift ring-1 ring-black/5 sm:w-60 lg:w-full">
              <Image src={lead.thumbnail.poster} alt={lead.tagline[contentLocale]} fill loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 280px, 240px" quality={75} className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
            </Link>
          ) : null}
        </header>

        {/* The reading column lines up under the headline rather than centring on its own. */}
        <div className="container-x pb-20">
          <div className="max-w-3xl">
            <aside className="rounded-[26px] border border-line bg-card px-6 py-6 sm:px-8" aria-labelledby="takeaways">
              <h2 id="takeaways" className="text-eyebrow text-coral">
                {t("blog.takeaways")}
              </h2>
              <ul className="mt-4 flex list-disc flex-col gap-2.5 pl-5 text-base leading-relaxed text-ink-soft marker:text-coral">
                {content.takeaways.map((item, i) => (
                  <li key={i}>
                    <RichText text={item} />
                  </li>
                ))}
              </ul>
            </aside>
  
            {/* A long post gets a list of its sections to jump to; a short one reads fine without. */}
            {sections.length >= 4 ? (
              <nav className="mt-8" aria-labelledby="contents">
                <p id="contents" className="text-eyebrow text-ink-soft">
                  {t("blog.contents")}
                </p>
                <ol className="mt-2 flex flex-col text-[15.5px] leading-snug">
                  {sections.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className="block py-1.5 text-ink-soft underline-offset-4 hover:text-ink hover:underline">
                        {s.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}

            <PostBody blocks={content.body} locale={contentLocale} />
  
            {/* Questions in full, not folded: an answer behind an accordion isn't in the HTML until it's opened. */}
            <section className="mt-16 border-t border-line pt-12" aria-labelledby="faq">
              <h2 id="faq" className="display-md">
                {t("blog.faqTitle")}
              </h2>
              <div className="mt-4 flex flex-col divide-y divide-line">
                {content.faq.map((item, i) => (
                  <div key={i} className="py-5">
                    <h3 className="text-lg font-medium text-ink">{item.q}</h3>
                    <p className="mt-2 leading-relaxed text-ink-soft">
                      <RichText text={item.a} />
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Who stands behind the post: a name and what he does here, linked to the page about us. */}
            <aside className="mt-12 rounded-[26px] border border-line bg-card px-6 py-6 sm:px-8" aria-labelledby="author">
              <p id="author" className="text-eyebrow text-ink-soft">
                {t("blog.writtenBy")}
              </p>
              <p className="mt-2 text-lg font-medium text-ink">{BLOG_AUTHOR}</p>
              <p className="mt-1.5 leading-relaxed text-ink-soft">
                {t("blog.authorBio")}{" "}
                <Link href="/about" className="underline underline-offset-4 hover:text-ink">
                  {t("blog.authorMore")}
                </Link>
              </p>
            </aside>
          </div>
        </div>
      </article>
      <LetterSlot locale={locale} where="blog" />

      {related.length > 0 ? (
        <section className="container-x pb-24" aria-labelledby="related">
          <h2 id="related" className="display-md">
            {t("blog.related")}
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <PostCard key={p.slug} post={p} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}
      <FinalCta />
    </>
  );
}

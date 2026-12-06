# The daily blog post

A routine runs this four times a day: a new post on tryethos.io/blog each time, in English and Spanish, live
within hours (step 6). Nobody reads it before it goes out, so this file and
`tests/unit/blog-posts.test.ts` are the editor.

It is the job tools like Soro sell (pick a keyword, research it, write, link, publish, report),
done in the repo and without their known failures: no filler, no invented facts, no dead links,
no two posts chasing the same search, and the product only where it genuinely helps.

Read `docs/blog/VOICE.md` before writing. The post format is `src/content/blog/types.ts`; the
existing posts in `src/content/blog/posts/` are the examples to match.

## 0. Start clean

This checkout belongs to the routine and nobody else.

```bash
git status --porcelain            # anything left from an earlier run?
git stash push -u -m "routine leftovers $(date -u +%F)"   # only if the line above printed something
git fetch origin main && git checkout main && git reset --hard origin/main
npm ci --no-audit --no-fund
```

The routine runs four times a day (06:17, 10:17, 14:17 and 18:17 UTC; four since 13 Nov 2026, when the
owner asked to cover every searched topic as fast as quality allows). If four posts in
`src/content/blog/posts/` already have today's date (UTC) as `published`, stop: today's posts are out. Say so in one line and end the
run.

On the mirror, earlier posts may still be waiting for the live repository's next publish run
(step 6). That's fine: they are on `main`, so the queue already lost their topics, and today's post
goes on top of them.

## 1. Pick today's topic

Take the first entry in `docs/blog/queue.json`. Before using it, check:

- No existing post answers the same search (compare with every post's `keyword` and title). The
  occasion pages own "digital <occasion> gifts" (`seo.occasion.*.title` in `messages/en.json`), so
  a post never targets those either.
- An entry with a `not_before` date waits until that day: leave it where it is and take the next.
- If a dated occasion is within ten weeks, an entry for it goes first: Halloween (31 Oct),
  Christmas (25 Dec), Valentine's Day (14 Feb), Mother's Day (UK: March or April; US: second
  Sunday of May; Spain: first Sunday of May), Father's Day (third Sunday of June). A post on this
  site takes weeks to be found, so it has to be out well before the day.

If the entry fails a check, delete it from the queue and take the next one.

An entry with a `"group"` is a member of one of the five topic groups in `docs/blog/TOPIC-GROUPS.md`
(the owner's plan for the big searches, 15 Nov 2026): read its group before writing. Its hub, its
free thing and its link rules apply in steps 3 and 4. Keep the groups' order in the queue unless the
topic check shows a topic's searchers want something else.

**Then check it with real search data** (`docs/blog/SEO-DATA.md`; up to about $1 for the whole run:
the owner said on 13 Nov that search-data cost is not a limit when it helps, so also get the top 10
of the keyword's two closest variants and read the structure of the top three pages with
`on_page/content_parsing/live` before writing).
Check the balance, then get the volume, difficulty and intent of the entry's `keyword` (US) and
`keyword_es` (Spain), and the top 10 for the English keyword (with the AI overview and "People also
ask"). Skip the entry, moving it to the end of the queue with a `"note"` saying why, when:
- the people searching want something else: the top 10 are shops, gift cards or tools, not pages
  that help someone make or write something;
- the difficulty is over 50 and the top five are big publishers;
- neither language has any monthly searches, unless it is a dated occasion within ten weeks, or
  the entry has `"for": "ai-answers"`: a page written to be what ChatGPT and Google's AI answers cite
  for a buyer's question (`docs/marketing/KEYWORDS.md`, "AI answers"), where the search volume
  doesn't measure what the page is worth.
Keep the numbers and the top 10 (titles, domains, the AI overview's cited pages, the "People also
ask" questions): steps 2 and 5 use them. If the data step can't run (the script exits 2), carry on
without it and say "search data skipped" in the report.

### Refill the queue when it has fewer than 10 entries, and every Monday

Add topics until it has 30, taking them first from the "Members to write" lists in
`docs/blog/TOPIC-GROUPS.md` that are neither queued nor published, each with its `"group"`. Each one
is a search someone types when they are about to make, write
or send something for a person they love: "what to write in an anniversary letter to your
boyfriend", "open when letter ideas", "6 month anniversary ideas". Use the WebSearch tool:

- Prefer searches where the current results are weak: forums, thin lists, spam on odd domains,
  PDFs. Skip head terms that big publishers own outright ("gift ideas for him").
- Follow what Search Console says we can win. On 9 Nov 2026 the posts on head terms that big
  publishers hold ("cute things to say to your boyfriend", "paragraphs for your girlfriend") sat
  at positions 46 to 78, page five and beyond, while page one or close to it came from searches
  next to what Ethos makes ("digital fortune cookie" at 7, "scratch card maker" at 11,
  "monthiversary ideas" at 13) and from Spanish, where the results are thinner (the Spanish
  Halloween post at about 8; the Spanish apology post had the most impressions of any). So of
  the topics you add, at least a third show a template doing what the searcher wants ("scratch
  card ideas", "funny fortune cookie messages"), and at least a third are picked by their Spanish
  keyword, where the Spanish results are forums, thin lists or translations.
- Every topic must lead naturally to one to three templates that fit it. Read the template's
  `src/templates/<slug>/manifest.ts` and never stretch what it does.
- One search, one post. If two topics would answer the same search, keep one.

When the search data works, choose refill topics with it rather than by feel: ask for keyword ideas
around three or four seeds next to what Ethos makes (`docs/blog/SEO-DATA.md`), and prefer phrases
with real monthly searches, difficulty under 30 and an intent that fits a post. `docs/marketing/KEYWORDS.md`,
when it exists, lists the opportunities already found: take from it first.

Then ask Search Console (free; SEO-DATA.md) for the searches we were shown for in the last 28 days
(`dimensions=query`), with the brand searches left out (SEO-DATA.md): a search with impressions
that no post of ours answers is one Google already connects with us. Queue the ones that fit,
before anything else.

Then mine the competitors (on the Monday refill, about $0.10): what the couples apps and gift makers
that hold the searches we want already rank for, and we don't. Take the two or three domains that
show up most in the newest section of `docs/blog/seo-ranks.md` and the top 10s you've seen
(trycandle.app, connectedcouples.app, gifft.me, 2-luv.com and the like), and pull each one's
`ranked_keywords` (US, positions 1–20, 100 or more searches a month; SEO-DATA.md). Drop what a post
of ours already answers, what's already queued, and anything whose searchers want a product we don't
make. What's left are searches proven winnable by a small site with our kind of content: queue the
best of them, with their volumes.

An entry is
`{ "slug", "keyword", "keyword_es", "occasion", "templates": [...], "angle" }`, where the angle is
what this post gives that the current results don't. With search data, also add `"volume"`,
`"volume_es"` and `"difficulty"` (the numbers when you added it). A topic for a dated occasion more than ten
weeks away also gets `"not_before": "YYYY-MM-DD"`, the day ten weeks before it.

## 2. Research (about fifteen minutes)

Start from step 1's top 10: read the best three or four of those pages (WebFetch), and search one or
two variants with WebSearch. Note what the top results cover, what they leave out, and the questions
people ask around it. Google's own "People also ask" questions come first in the FAQ, and the post
must answer each of them better than the page Google shows for it. Where the AI overview cites
pages, find what those pages say that the overview quotes: first-hand specifics are what it picks.

Facts: state only what you can stand behind. A statistic needs a named source you found, linked.
No invented quotes, customers, reviews, studies or numbers. Facts about Ethos come only from the
files listed in `docs/blog/VOICE.md`.

A comparison post (a queue entry with `"for": "ai-answers"`) follows `docs/blog/VOICE.md`,
"Comparison posts": open every maker's own pages today, write down each page you used, and put that
list in the review record as `sources`, so the editor can open the same pages.

## 3. Write it

Create `src/content/blog/posts/<slug>.ts` (one `export const post: BlogPost`) and add it to
`POSTS` in `src/content/blog/index.ts`.

- `published`: today's date in UTC, `YYYY-MM-DD`. `templates`: the entry's templates, best fit
  first; the first is the header image and the share card. `occasion`: the entry's.
- **English** (`content.en`):
  - `title`: up to 60 characters, the keyword in natural words.
  - `description`: 110 to 160 characters, saying what the reader gets.
  - `keyword`: the entry's, lowercase.
  - `lead`: 30 to 90 words that answer the search in the first two sentences.
  - `takeaways`: three to five lines.
  - Answer first, in every section: the first paragraph under each `h2` is 40 to 60 words that
    answer that heading on their own, so it still makes sense quoted alone. The detail, examples
    and lists come after it. (Owner, 6 Dec 2026: search and AI answers quote a passage, not a page.)
  - `body`: at least four `h2` sections and at least 1,000 words; aim for 1,200 to 1,800. Lists
    and a table where they help. Where the topic is about writing, give two to six real sample
    lines as `quote` blocks. One to three `template` blocks, each a template that genuinely fits.
  - `faq`: three to five of the real questions people search, each answer complete on its own.
- **Spanish** (`content.es`): the same post in natural Spanish from Spain (tú, vosotros, móvil), the
  way `messages/es.json` and `src/content/occasions.ts` are written. Localise, don't transliterate:
  the Spanish keyword is what a Spanish speaker types for the same thing. The same templates,
  images and number of questions as the English. Neither language names Spain or a Spanish city
  (the guard refuses the post): for a European city in an example, use Lisbon.
- **Links**:
  - At least three links in the text to pages on the site: `/templates/<slug>`,
    `/occasions/<occasion>`, `/pricing`, `/blog/<slug>`.
  - Where the reader is choosing or making something for a person, link `/gifts` with the words
    "digital gift" or "digital gifts" (Spanish: "regalo digital", "regalos digitales"), and the
    matching `/gifts/for-<who>` page (boyfriend, girlfriend, husband, wife, best-friend, mom, dad)
    when the post is about one of them. `/gifts` is the page meant to be found for "digital gift".
  - When an older post is relevant, link to it.
  - Two or three external links, https only, to sources you actually read, on at least two
    different sites (the owner, 4 Dec 2026: 64 of 98 posts linked to nothing outside the site, and
    a page that shows where its facts come from is trusted more by readers, Google and the AI
    answers). A source is where a custom, a number, a quote, a rule of etiquette or a piece of
    advice comes from: a study, a dictionary, a museum or archive, a named expert, a reference
    work. State the fact in the sentence and link the words that name the source. Never a
    competitor's sales page, a content farm, or a link added only to have one: if the post has no
    fact worth a source yet, find one that makes the post better (where the custom began, what a
    study found, how the word is defined) and write it in. The test refuses a post published
    from 6 Dec 2026 with fewer than two.
  - Site paths never carry `/es`: the link adds the language.
- **Images**: the template posters are the images (the header and each template block). Add a
  screenshot only if it shows something the poster doesn't: save it as
  `public/blog/<slug>/<descriptive-name>.webp`, under 1200 px wide and 150 KB, with its real
  width and height and a descriptive alt text.

## 4. Link it in

Add a sentence linking to the new post in one or two older posts where it genuinely helps their
reader, in both languages. Leave their `updated` alone for that. Every post must link to at least
one other post; the test checks it.

A member of a topic group (`docs/blog/TOPIC-GROUPS.md`) also links up to its hub in its first third
and to one or two other members, and when the hub is a blog post, this same commit adds the new post
to the hub (rules 1 to 3 there). When the hub is a site page, add the "For a person" line to
`docs/blog/seo-backlog.md` instead.

## 5. Check

Run these in order and fix whatever fails:

```bash
npx vitest run tests/unit/blog-posts.test.ts tests/unit/messages.test.ts
npm run lint          # errors fail; the two old warnings in scripts/ don't
npm run typecheck
npm run test
npm run build         # prerenders the post in both languages
```

Then look at what the build made. The post is prerendered, so its HTML is on disk; there's no
server to start or stop:

```bash
ls -l .next/server/app/en/blog/<slug>.html .next/server/app/es/blog/<slug>.html   # both exist
grep -o "<h1[^>]*>[^<]*" .next/server/app/en/blog/<slug>.html                     # the English title
grep -o "<h1[^>]*>[^<]*" .next/server/app/es/blog/<slug>.html                     # the Spanish title
grep -c "<slug>" .next/server/app/sitemap.xml.body                                # 2 or more
grep -c "<slug>" .next/server/app/llms.txt.body                                   # 1 or more
```

Last, read the English once as the person who searched for it. Does the lead answer them? Is every
claim true? Would they be glad they clicked? Fix what isn't so.

### The review panel: nothing goes out below 10/10

Then run the panel in `docs/blog/RUBRIC.md`. Three fresh reviewer subagents read the post in
parallel, each told not to edit any file:
- the reader who searched for it;
- the editor and fact-checker;
- the search competitor, who compares the post with what ranks now. Give this reviewer step 1's
  data: the volume and difficulty, the top 10's titles and domains, the AI overview's cited pages
  and the "People also ask" questions. A post that leaves one of those questions unanswered, or
  gives the searcher less than the page ranking first, can't score 10.

Apply their fixes, then rerun the checks above. Then run a fresh panel on the new version, and give
each new reviewer the last round's review from its role so it checks those fixes. Repeat until all
three overall scores are 10, no criterion is under 9 and there are no dealbreakers.
There are at most five rounds; the rubric says what to do if the post doesn't get there. Write
every round to `docs/blog/reviews/<slug>.json`: the test fails a post without a record ending
10/10/10.

If something fails and you can't fix it in this run, don't publish. That includes a panel that
doesn't reach 10/10 in five rounds. Stash the work, leave the queue as the rubric
says, and report what failed.

## 6. Publish

In one commit, add:
- the post and `index.ts`;
- its review record `docs/blog/reviews/<slug>.json`;
- any older posts you linked from;
- `docs/blog/queue.json` with today's entry removed;
- `docs/blog/seo-log.md`, if the search data ran;
- `public/blog/<slug>/`, if you added images.

Use the message `blog: <English title>`, and commit as the team's author: Vercel blocks the deploy
of a commit whose author isn't on the team, and the cloud's default (`Claude`) isn't.

```bash
git -c user.name="Haralds" -c user.email="adulis2014@gmail.com" commit -m "blog: <English title>"
```

Only one repository goes live: Vercel deploys `main` of `github.com/reasj2/ethoslove`. The public
mirror `github.com/ViesulisHaris/ethoslove` deploys nothing; its `main` is a copy of the live one,
ahead of it only by blog posts waiting to be published. Look at where this checkout pushes before
you push:

```bash
git remote get-url origin
```

If that is `reasj2/ethoslove`, push:

```bash
git push origin main
```

If the push is rejected because `main` moved, run
`git -c user.name="Haralds" -c user.email="adulis2014@gmail.com" pull --rebase origin main`, repeat
the first four checks, and push again. The post is at `https://tryethos.io/blog/<slug>` a few minutes
later.

If it is anything else (the mirror), push the commit to the mirror's `main`:

```bash
git push origin HEAD:main
```

If that is rejected because `main` moved, pull with `--rebase` as above, repeat the first four
checks, and push again. Never force-push.

The live repository's **Publish blog** workflow (`.github/workflows/publish-blog.yml`) reads the
mirror at 07:43, 10:43, 13:43 and 16:43 UTC, an hour and a half after each routine run and again
three hours later, with no key, since the mirror is public. It checks the new commits
with `scripts/blog-guard.mjs` (only files under `src/content/blog/`, `public/blog/` and
`docs/blog/`; a post file must be plain data; the team's author), moves the live `main` to them,
runs the blog tests and the type check, pushes (Vercel deploys it), waits for the post on
tryethos.io and tells IndexNow. Keep everything inside those three folders: a commit that touches
anything else stops every post behind it until someone fixes the mirror. Skip the live check below
(the workflow does it) and report it as queued (step 7).

### When the network allows it: check it's live, then ping IndexNow

This box usually can't reach the live site, so try once and skip this step if it doesn't answer.
If it does, wait for the deploy, then tell the IndexNow engines (Bing, and through it ChatGPT
search, Copilot and DuckDuckGo):

```bash
curl -s -o /dev/null -w "%{http_code}\n" --max-time 10 https://tryethos.io/     # not 200: skip
for i in $(seq 1 20); do [ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 https://tryethos.io/blog/<slug>)" = 200 ] && break; sleep 30; done
node scripts/indexnow.mjs https://tryethos.io/blog/<slug> https://tryethos.io/es/blog/<slug>
```

## 7. Report

Send one push notification: `New on tryethos.io: <English title>`, or, when it went to a branch,
`Blog post queued, live at the next publish run: <English title>`.

The final message is what the owner reads on their phone. Write only:
- the title;
- the link, https://tryethos.io/blog/<slug>;
- the search it targets, with its monthly searches and difficulty when the data ran;
- the templates it recommends;
- what the search data cost this run (the sum of this run's rows in `docs/blog/seo-log.md`);
- the panel's verdict, for example `Panel 10/10/10 after 2 rounds`;
- "Live and sent to IndexNow", or "Live check skipped (no network)", or "Queued on the mirror's
  main; the live repository publishes it at the next of 07:43, 10:43, 13:43 or 16:43 UTC";
- one line if anything was skipped or failed.

## Never

- Never change anything outside `src/content/blog/`, `public/blog/` and `docs/blog/`. Templates,
  prices, the editor and the site's code are not the routine's to touch. If the build breaks
  because of code outside the blog, report it and publish nothing.
- Never invent facts, statistics, reviews, quotes or customers, and never claim something Ethos
  doesn't do.
- Never copy sentences from another site.
- Never publish more than four posts in one day, and never publish a post that failed a check or
  that the panel hasn't rated 10/10.
- Never present a made-up couple as real (the TikTok account's couple stays on TikTok).

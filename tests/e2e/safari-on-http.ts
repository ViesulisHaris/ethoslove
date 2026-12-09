import type { BrowserContext } from "@playwright/test";

const UPGRADE = "upgrade-insecure-requests";

/**
 * Lets Playwright's WebKit load a production build served over plain http (`npm run start`, as
 * CI=true runs the suite). The build's Content-Security-Policy carries `upgrade-insecure-requests`
 * (next.config.ts; a development server leaves it out). Chromium exempts http://localhost from that
 * upgrade; WebKit does not, so it asked for every stylesheet, script, font and picture at
 * https://localhost, each failed ("SSL connect error"), and a Safari test measured an unstyled page
 * with no script: /tools/halfway-between-two-cities read 518px wider than an iPhone, where the live
 * page (https) fits. This takes that one directive out of the pages' header, in the test's own
 * browser only; the rest of the policy is still enforced.
 *
 * It does nothing where the server does not send the directive, or is reached over https: answering
 * a development server's pages from here made WebKit load them a second time, and what the test
 * held left the page. (Not a spec file: Playwright doesn't run it.)
 */
export async function loadOverHttp(context: BrowserContext, baseURL: string | undefined) {
  const origin = new URL(baseURL ?? "http://localhost:3000").origin;
  if (!origin.startsWith("http://")) return;
  const sent = (await context.request.get(`${origin}/legal/terms`)).headers()["content-security-policy"] ?? "";
  if (!sent.includes(UPGRADE)) return;
  await context.route(
    (url) => url.origin === origin,
    async (route) => {
      if (!route.request().isNavigationRequest()) return route.fallback();
      const response = await route.fetch();
      const headers = response.headers();
      const policy = headers["content-security-policy"];
      if (policy) {
        headers["content-security-policy"] = policy
          .split(";")
          .map((directive) => directive.trim())
          .filter((directive) => directive !== UPGRADE)
          .join("; ");
      }
      await route.fulfill({ response, headers });
    },
  );
}

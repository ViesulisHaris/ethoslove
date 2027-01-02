"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Mail, MailCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { unsentEmailsOn } from "@/lib/lifecycle/unsent-flag";
import { SUPABASE_CONFIGURED } from "@/lib/supabase/configured";
import { checkEmail } from "@/lib/auth/email-check";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Inlined at build time. Off until the Apple provider is set up in Supabase (scripts/apple-sign-in.mjs).
const APPLE_ENABLED = process.env.NEXT_PUBLIC_AUTH_APPLE_ENABLED === "true";

/** The client library, 60 KB, arrives the first time it is needed — on submit — not with the form. */
const client = () => import("@/lib/supabase/client").then((m) => m.getSupabaseBrowserClient());

/** Only allow same-origin relative paths as post-login destinations. */
function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

/** Remembers where to go after the callback (a short cookie) and returns the clean callback address. */
function callbackFor(next: string): string {
  document.cookie = `auth_next=${encodeURIComponent(next)}; Path=/; Max-Age=600; SameSite=Lax`;
  return `${window.location.origin}/auth/callback`;
}

const noStore = () => () => {};

/**
 * The address's query, read once the page is running. Not `useSearchParams`: on the statically built
 * /login it made the whole form render only in the browser, so its HTML held nothing and a slow
 * phone drew the form four seconds in. `next` and the callback's error are only ever needed after
 * that anyway: on a press, and in a line under the form.
 */
function useQuery(): URLSearchParams {
  const search = useSyncExternalStore(noStore, () => window.location.search, () => "");
  return new URLSearchParams(search);
}

/** `bare` (with compact): no title or blurb of its own, for a card that already has both (the publish sheet). */
export function AuthForm({
  mode,
  next: nextOverride,
  compact = false,
  bare = false,
  email: knownEmail = "",
  title,
  subtitle,
  stay = false,
}: {
  mode: "login" | "signup";
  next?: string;
  compact?: boolean;
  bare?: boolean;
  email?: string;
  /** Said instead of "Welcome back" where the form is a step in something else (the editor's group card panel), with the line under it. */
  title?: string;
  subtitle?: string;
  /** Only the emailed code, which signs in without leaving the page: for a page that holds something leaving would lose. */
  stay?: boolean;
}) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const search = useQuery();
  const next = safeNext(nextOverride ?? search.get("next"));
  const callbackError = search.get("error") === "callback";

  // False in the server's HTML and until the page has come alive in the browser.
  const alive = useSyncExternalStore(noStore, () => true, () => false);
  const [email, setEmail] = useState(knownEmail);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [code, setCode] = useState("");
  const [codeState, setCodeState] = useState<"idle" | "checking" | "wrong">("idle");
  const [emailNote, setEmailNote] = useState<null | { kind: "noDot" } | { kind: "suggest"; typed: string; suggestion: string }>(null);
  const router = useRouter();

  /** The same email carries a 6-digit code; typing it here works even if the link opens elsewhere. */
  const verifyCode = async (e: FormEvent) => {
    e.preventDefault();
    if (!SUPABASE_CONFIGURED || code.length < 6) return;
    setCodeState("checking");
    const supabase = await client();
    if (!supabase) return setCodeState("idle");
    const { error } = await supabase.auth.verifyOtp({ email, token: code.trim(), type: "email" });
    if (error) {
      setCodeState("wrong");
      return;
    }
    router.push(next);
    router.refresh();
  };

  /**
   * Keep redirectTo on a clean allowlisted path (no ?next=). Supabase rejects
   * `.../auth/callback?next=/dashboard` when only `.../auth/callback` is listed,
   * falls back to Site URL (production), and PKCE exchange fails.
   */
  const redirectTo = () => callbackFor(next);

  /** Sends the link to `to`; `asTyped` skips the slip check, for an address the person chose to keep. */
  const sendTo = async (to: string, asTyped = false) => {
    if (!SUPABASE_CONFIGURED || !to.trim()) return;
    const check = asTyped ? ({ kind: "ok" } as const) : checkEmail(to);
    if (check.kind !== "ok") return setEmailNote(check.kind === "noDot" ? { kind: "noDot" } : { kind: "suggest", typed: to, suggestion: check.suggestion });
    setEmailNote(null);
    setStatus("sending");
    const supabase = await client();
    if (!supabase) return setStatus("error");
    const { error } = await supabase.auth.signInWithOtp({
      email: to,
      options: { emailRedirectTo: redirectTo(), shouldCreateUser: true, data: { locale } },
    });
    setStatus(error ? "error" : "sent");
  };

  const sendMagicLink = (e: FormEvent) => {
    e.preventDefault();
    // Pressed again on the very address we questioned: the person has seen the suggestion and keeps it.
    void sendTo(email, emailNote?.kind === "suggest" && emailNote.typed === email);
  };

  const takeSuggestion = (suggestion: string) => {
    setEmail(suggestion);
    void sendTo(suggestion, true);
  };

  const oauth = async (provider: "apple" | "google") => {
    const supabase = await client();
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: redirectTo() } });
  };

  return (
    <div className={compact ? "w-full" : "w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-lift sm:p-9"}>
      {/* Compact, the form sits inside another page (the publish sheet, /redeem, /for-two/join) under
          that page's own h1 and a "Sign in to…" h2, so its title is a step below rather than a second h1. */}
      {compact && bare ? null : compact ? (
        <h3 className="font-display text-xl">{title ?? (mode === "login" ? t("loginTitle") : t("signupTitle"))}</h3>
      ) : (
        <h1 className="display-md">{mode === "login" ? t("loginTitle") : t("signupTitle")}</h1>
      )}
      {compact && bare ? null : (
        <p className="mt-2 text-sm text-muted-foreground">
          {subtitle ?? (mode === "login" ? t("loginSubtitle") : t("signupSubtitle"))}
        </p>
      )}

      {!SUPABASE_CONFIGURED ? (
        <div className="mt-6 rounded-xl border border-dashed border-gold/60 bg-gold/5 p-4 text-sm">
          <p className="font-medium">{t("notConfiguredTitle")}</p>
          <p className="mt-1 text-muted-foreground">{t("notConfiguredDetail")}</p>
        </div>
      ) : status === "sent" ? (
        <div className="mt-6 flex flex-col items-center rounded-xl bg-accent p-6 text-center">
          <MailCheck className="size-8 text-coral" aria-hidden="true" />
          <p className="mt-3 font-medium">{t("linkSent")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t(stay ? "codeSentDetail" : "linkSentDetail", { email })}</p>
          <form onSubmit={verifyCode} className="mt-5 flex w-full max-w-xs flex-col gap-2">
            <Label htmlFor="otp" className="text-xs text-muted-foreground">{t("codeLabel")}</Label>
            <div className="flex gap-2">
              <Input
                id="otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={8}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, ""));
                  if (codeState === "wrong") setCodeState("idle");
                }}
                placeholder="123456"
                className="h-11 text-center font-mono text-lg tracking-[0.3em]"
              />
              <Button type="submit" className="h-11 rounded-full px-5" disabled={code.length < 6 || codeState === "checking"}>
                {codeState === "checking" ? "…" : t("verify")}
              </Button>
            </div>
            {codeState === "wrong" ? <p role="alert" className="text-xs text-destructive">{t("codeWrong")}</p> : stay ? null : <p className="text-xs text-muted-foreground">{t("codeHint")}</p>}
          </form>
          <button type="button" onClick={() => { setStatus("idle"); setCode(""); }} className="mt-4 text-xs text-muted-foreground underline underline-offset-4">
            {t("useAnotherEmail")}
          </button>
        </div>
      ) : (
        <>
          {callbackError ? (
            <form onSubmit={verifyCode} className="mt-5 rounded-xl bg-accent p-4">
              <p role="alert" className="text-sm font-medium">{t("callbackError")}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t("callbackCodeHint")}</p>
              <div className="mt-4 flex flex-col gap-2">
                <Label htmlFor="email-for-code" className="text-xs text-muted-foreground">{t("emailLabel")}</Label>
                <Input
                  id="email-for-code"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailNote) setEmailNote(null);
                  }}
                  placeholder={t("emailPlaceholder")}
                  className="h-11"
                />
                <Label htmlFor="otp" className="mt-1 text-xs text-muted-foreground">{t("codeLabel")}</Label>
                <div className="flex gap-2">
                  <Input
                    id="otp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]*"
                    maxLength={8}
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.replace(/\D/g, ""));
                      if (codeState === "wrong") setCodeState("idle");
                    }}
                    placeholder="123456"
                    className="h-11 text-center font-mono text-lg tracking-[0.3em]"
                  />
                  <Button type="submit" className="h-11 rounded-full px-5" disabled={!email || code.length < 6 || codeState === "checking"}>
                    {codeState === "checking" ? "…" : t("verify")}
                  </Button>
                </div>
                {codeState === "wrong" ? <p role="alert" className="text-xs text-destructive">{t("codeWrong")}</p> : null}
              </div>
            </form>
          ) : null}
          <form onSubmit={sendMagicLink} className="mt-6 flex flex-col gap-4">
            {callbackError ? null : (
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">{t("emailLabel")}</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailNote) setEmailNote(null);
                  }}
                  aria-invalid={emailNote?.kind === "noDot" || undefined}
                  aria-describedby={emailNote ? "email-note" : undefined}
                  placeholder={t("emailPlaceholder")}
                  className="h-11"
                />
              </div>
            )}
            {emailNote?.kind === "noDot" ? (
              <p id="email-note" role="alert" data-email-note="noDot" className="-mt-2 text-sm text-destructive">
                {t("emailNoDot")}
              </p>
            ) : emailNote?.kind === "suggest" ? (
              <div id="email-note" role="alert" data-email-note="suggest" className="-mt-1 rounded-xl bg-accent px-4 py-3 text-sm">
                <p>
                  {t.rich("emailDidYouMean", {
                    suggestion: emailNote.suggestion,
                    take: (chunks) => (
                      <button type="button" data-take-suggestion onClick={() => takeSuggestion(emailNote.suggestion)} className="-my-3 inline-flex min-h-11 items-center font-medium text-coral underline underline-offset-4">
                        {chunks}
                      </button>
                    ),
                  })}
                </p>
                <button type="button" onClick={() => void sendTo(emailNote.typed, true)} className="-mb-2 inline-flex min-h-11 items-center text-left text-xs text-muted-foreground underline underline-offset-4">
                  {t("emailKeepTyped", { email: emailNote.typed })}
                </button>
              </div>
            ) : null}
            {/* Not pressable until the page is alive: pressed sooner, the browser sent the form itself, the page came back empty and nothing was sent (the confirming walk of 23 Nov 2026, on a slow phone). */}
            <Button type="submit" className="h-11 rounded-full" disabled={!alive || status === "sending" || (callbackError && !email.trim())}>
              <Mail className="size-4" />
              <span>{status === "sending" ? t("sending") : t("sendLink")}</span>
            </Button>
            {status === "error" ? (
              <p role="alert" className="text-sm text-destructive">
                {t("error")}
              </p>
            ) : null}
          </form>

          {stay ? null : (
            <>
              <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground uppercase">
                <span className="h-px flex-1 bg-border" />
                {t("or")}
                <span className="h-px flex-1 bg-border" />
              </div>
              <div className="flex flex-col gap-3">
                {APPLE_ENABLED ? (
                  <Button variant="outline" className="h-11 w-full rounded-full" onClick={() => oauth("apple")}>
                    <AppleIcon />
                    {t("continueWithApple")}
                  </Button>
                ) : null}
                <Button variant="outline" className="h-11 w-full rounded-full" onClick={() => oauth("google")}>
                  <GoogleIcon />
                  {t("continueWithGoogle")}
                </Button>
              </div>
            </>
          )}
          {/* Said where the address is given, while the email about an unsent gift is on (lib/lifecycle/unsent-flag.ts). */}
          {unsentEmailsOn() ? (
            <p className="mt-4 text-center text-xs text-balance text-muted-foreground" data-testid="unsent-note">
              {t("unsentNote")}
            </p>
          ) : null}
        </>
      )}

      {stay ? null : (
        <p className="mt-7 text-center text-sm text-muted-foreground">
          {mode === "login" ? t("noAccount") : t("haveAccount")}{" "}
          <Link href={mode === "login" ? "/signup" : "/login"} className="inline-block py-2 font-medium text-coral">
            {mode === "login" ? t("signupTitle") : t("loginTitle")}
          </Link>
        </p>
      )}
      <p className="mt-4 text-center text-xs text-muted-foreground">
        {t.rich("legalNote", {
          terms: (chunks) => (
            <Link href="/legal/terms" className="underline underline-offset-2">
              {chunks}
            </Link>
          ),
          privacy: (chunks) => (
            <Link href="/legal/privacy" className="underline underline-offset-2">
              {chunks}
            </Link>
          ),
        })}
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.9 1.5l2.6-2.6C16.9 3.1 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12Z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

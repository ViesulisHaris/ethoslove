"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Lock } from "lucide-react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import type { GiftLocale } from "@/lib/gift/schema";
import { unlockAnswer, type UnlockAnswer } from "@/lib/gift/unlock-answer";
import { LogoMark } from "@/components/shared/logo";

const S = {
  en: { title: "This one's locked.", blurb: "{sender} set a password. It's something only you would know.", placeholder: "Password", open: "Open", wrong: "That's not it. Try again.", many: "That's a lot of tries. Wait ten minutes, then try again.", failed: "That didn't go through. Check your internet and try again.", busy: "Checking…" },
  es: { title: "Este está cerrado.", blurb: "{sender} puso una contraseña. Es algo que solo tú sabrías.", placeholder: "Contraseña", open: "Abrir", wrong: "No es esa. Inténtalo otra vez.", many: "Son muchos intentos. Espera diez minutos y vuelve a probar.", failed: "No se ha podido comprobar. Mira tu internet e inténtalo otra vez.", busy: "Comprobando…" },
};

/** A line that drops can leave a request without an answer for minutes. */
const GIVE_UP_MS = 15_000;

export function LockScreen({ shortId, senderName, locale }: { shortId: string; senderName: string; locale: GiftLocale }) {
  const t = S[locale] ?? S.en;
  const router = useRouter();
  const [value, setValue] = useState("");
  const [state, setState] = useState<"idle" | "busy" | Exclude<UnlockAnswer, "open">>("idle");
  // The gift is on its way in place of this screen: still "Checking…" until it is there.
  const [opening, startOpening] = useTransition();
  const busy = state === "busy" || opening;
  const refused = state === "idle" || state === "busy" ? null : t[state];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState("busy");
    const late = new AbortController();
    const giveUp = window.setTimeout(() => late.abort(), GIVE_UP_MS);
    const res = await fetch(`/api/gift/${shortId}/unlock`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: value }), signal: late.signal }).catch(() => null);
    window.clearTimeout(giveUp);
    const answer = unlockAnswer(res?.status ?? null);
    if (answer !== "open") return setState(answer);
    setState("idle");
    startOpening(() => router.refresh());
  };

  return (
    <div translate="no" className="flex min-h-dvh flex-col items-center justify-center bg-night px-8 text-center text-paper">
      <div className="grain-overlay" />
      <LogoMark className="size-12" />
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 140, damping: 16, delay: 0.15 }} className="mt-8 grid size-16 place-items-center rounded-full bg-white/8">
        <Lock className="size-6 text-coral" />
      </motion.div>
      <h1 className="mt-6 text-[1.8rem] leading-tight italic" style={{ fontFamily: "var(--font-display)" }}>
        {t.title}
      </h1>
      <p className="mt-2 max-w-xs text-sm text-paper/60">{t.blurb.replace("{sender}", senderName)}</p>
      <form onSubmit={submit} className="mt-8 flex w-full max-w-xs flex-col gap-3">
        <input
          type="password"
          autoFocus
          maxLength={64}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (refused) setState("idle");
          }}
          placeholder={t.placeholder}
          className="h-12 rounded-full border border-white/15 bg-white/8 px-5 text-center text-base text-paper placeholder:text-paper/40 focus:border-coral focus:outline-none"
        />
        <motion.button type="submit" disabled={!value.trim() || busy} whileTap={{ scale: 0.97 }} animate={state === "wrong" ? { x: [0, -8, 8, -6, 6, 0] } : {}} transition={{ duration: 0.4 }} className="h-12 rounded-full bg-coral text-[15px] font-semibold text-paper shadow-glow disabled:opacity-50">
          {busy ? t.busy : t.open}
        </motion.button>
        {refused ? (
          <p role="alert" className="text-sm text-coral">
            {refused}
          </p>
        ) : null}
      </form>
    </div>
  );
}

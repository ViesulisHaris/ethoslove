"use client";

import { publishGift } from "@/app/actions/gift";
import { stuckUploads } from "./failed-uploads";
import { useEditor } from "./store";

/** What the send screen decides besides the gift itself (components/editor/publish-sheet.tsx). */
export type SendOptions = {
  removeWatermark: boolean;
  /** passwordChoice (./gift-password): a new password, `null` for none, or left out to leave it as it is. */
  password?: string | null;
  keepsPassword?: true;
  schedule?: { unlockAt: string; timezone: string };
  replyToken?: string;
  useGift?: true;
  quiet?: true;
  acceptFreeTerms?: true;
};

type Published = Awaited<ReturnType<typeof publishGift>>;
/** What the server answered, with the id the gift went out under; or why it was never asked. */
export type SendResult = (Extract<Published, { ok: true }> & { giftId: string }) | Extract<Published, { ok: false }>;

/**
 * Publishes the gift open in the editor, its files first.
 *
 * The draft row this device remembers can be gone by then: deleted in My gifts, tidied away, or made
 * under another account this browser was signed in to. A draft then moves to a fresh row, once, the
 * way the autosave moves one (syncNow), and goes out from there with everything that was asked for
 * the first time. Until 25 Dec 2026 only an edit set that off: a buyer who came back from paying and
 * pressed Publish was refused ten times in 1 h 46 min.
 *
 * A gift that is already out never moves. Its recipient holds the link to it, and a copy would be a
 * second gift.
 *
 * Files can take a minute to go up, and the sender may have closed the screen and opened another gift
 * by then. That one was never sent, so nothing goes out.
 */
export async function sendGift(options: SendOptions): Promise<SendResult> {
  const editor = useEditor.getState;
  const { openedAs } = editor();
  const left = () => editor().openedAs !== openedAs;
  const publish = async (giftId: string): Promise<SendResult> => {
    if (left()) return { ok: false, error: "left" };
    // A request that never gets an answer throws; at the button that is a refusal like any other.
    const result = await publishGift({ giftId, data: editor().serializedForServer(), ...options }).catch(() => ({ ok: false as const, error: "unreachable" }));
    if (result.ok) return { ...result, giftId };
    if (!left()) {
      // From here on the box says there is none, so their next press sends the gift as they see it.
      if (result.error === "password_gone") editor().passwordGone();
      // The password goes on before the rest of the gift does, and the answer can be lost after both.
      else if (options.password) editor().passwordMayBeOn();
    }
    return result;
  };

  const giftId = await editor().ensureRemote();
  if (!giftId) return { ok: false, error: "no_gift" };
  await editor().uploadPending();
  const answer = await publish(giftId);
  if (answer.ok || answer.error !== "not_found" || left() || editor().status !== "draft") return answer;

  await editor().syncNow();
  if (left()) return answer;
  // The same row when the save found it after all; the one the autosave is making when it got there first.
  const fresh = await editor().ensureRemote();
  if (!fresh || fresh === giftId) return answer;
  await editor().uploadPending();
  // Files that went with the old row and aren't on this device: the checklist says which, and what to do.
  if (stuckUploads(editor().data, editor().assets).length > 0) return { ok: false, error: "files_missing" };
  return publish(fresh);
}

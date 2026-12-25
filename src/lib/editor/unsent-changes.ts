import { stuckUploads } from "./failed-uploads";
import type { EditorState } from "./store";
import type { ScheduleSettings } from "./types";

const at = (s: ScheduleSettings) => (s.unlockAt ? Date.parse(s.unlockAt) : null);
const sameDate = (a: ScheduleSettings, b: ScheduleSettings) => a.enabled === b.enabled && (!a.enabled || (at(a) === at(b) && a.timezone === b.timezone));

/**
 * Does the editor hold something the recipient's gift doesn't? Only asked of a gift that is out: a
 * draft is nobody's yet.
 *
 * Its words save themselves into it, until something in it has to be paid for (a photo or a long
 * letter put in a free Letter after it was sent): that save is refused, and every one after it. Its
 * date, password and footer count only on Publish. Until 25 Dec 2026 a phone said nothing of either:
 * in one day thirteen senders were refused like that, one of them 44 times in seven minutes, and nine
 * never opened the send screen.
 */
export function hasUnsentChanges(s: Pick<EditorState, "status" | "behind" | "sentWith" | "schedule" | "password" | "hasPassword" | "passwordOff" | "removeWatermark">): boolean {
  if (s.status === "draft") return false;
  if (s.behind) return true;
  if (!s.sentWith) return false;
  return (
    !sameDate(s.schedule, s.sentWith.schedule) ||
    // Only taking it off: a paid gift never carries the footer, whatever the switch says (lib/gift/publish.ts).
    (s.removeWatermark && !s.sentWith.removeWatermark) ||
    (s.hasPassword && s.passwordOff) ||
    (Boolean(s.password.trim()) && s.password !== s.sentWith.password)
  );
}

/**
 * What Publish is for on a gift that has gone out in this visit: sending it again, or its link once
 * more. A change the autosave hasn't reached yet and a file still on this device count as well: the
 * gift may turn out not to take them without paying.
 */
export function somethingToSend(s: Pick<EditorState, "status" | "behind" | "dirty" | "sentWith" | "schedule" | "password" | "hasPassword" | "passwordOff" | "removeWatermark" | "data" | "assets">): boolean {
  return hasUnsentChanges(s) || s.dirty || stuckUploads(s.data, s.assets).length > 0;
}

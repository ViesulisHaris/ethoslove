import type { EditorState } from "./store";

type Password = Pick<EditorState, "password" | "hasPassword" | "passwordOff">;

/**
 * What a send says about the password: a new one, none from now on (`null`), the one the gift has
 * already, or nothing at all.
 *
 * Only its hash is stored, so the editor can't show a password a gift went out with, and the box is
 * empty when that gift is opened again. Until 25 Dec 2026 an empty box meant "no password": publishing
 * one small change took the password off the gift, and its sender wasn't told.
 */
export function passwordChoice({ password, hasPassword, passwordOff }: Password): { password?: string | null; keepsPassword?: true } {
  if (password.trim()) return { password };
  if (passwordOff) return { password: null };
  return hasPassword ? { keepsPassword: true } : {};
}

/** Will the gift ask for a password? It is a paid part, typed just now or on the gift from before. */
export function usesPassword({ password, hasPassword, passwordOff }: Password): boolean {
  return Boolean(password.trim()) || (hasPassword && !passwordOff);
}

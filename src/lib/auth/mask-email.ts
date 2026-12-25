const HIDDEN = "•••";

/**
 * An address its owner recognises and nobody else learns: "m•••@gmail.com". The first letter and the
 * part after the @, with the same dots however long the name is; a name of one letter shows none of it.
 */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf("@");
  if (at < 0) return HIDDEN;
  const name = Array.from(email.slice(0, at));
  return `${name.length > 1 ? name[0] : ""}${HIDDEN}${email.slice(at)}`;
}

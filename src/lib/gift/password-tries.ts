const firstUp = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const eachUp = (text: string) => text.replace(/(^|\s)(\S)/g, (_, gap: string, letter: string) => gap + letter.toUpperCase());

/**
 * The ways of writing what a recipient typed, as it is first.
 *
 * A gift's password is compared by its hash, exact to the letter, and phones change one between two
 * people. The sender's starts it with a capital, leaves a space after a word it suggested and curls an
 * apostrophe; the recipient's box hides what is typed and does none of that. Capitals, spaces around it
 * and apostrophes are therefore let through; another word never is.
 */
export function passwordTries(typed: string): string[] {
  const text = typed.trim();
  const low = text.toLowerCase();
  const written = [text, low, firstUp(text), firstUp(low), eachUp(low)].flatMap((form) => [form, form.replace(/'/g, "’"), form.replace(/’/g, "'")]);
  return [...new Set([typed, ...written, ...written.map((form) => `${form} `)])].filter((form) => form.trim() && form.length <= 64);
}

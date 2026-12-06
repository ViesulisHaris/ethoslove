/**
 * How much of a song's names a gift keeps. A music catalog writes them as long as it likes: a cast
 * recording lists every singer (160 characters for one Hamilton song), a medley lists every tune. On
 * 6 Dec 2026 such a song was refused whole, on every save and every publish, and a buyer who had
 * paid could not send the gift. Names are cut to fit; a song is never refused for them.
 */
export const MUSIC_TEXT_MAX = 120;
export const MUSIC_URL_MAX = 500;

/** `value` cut to `max`, never through the middle of an emoji: half of one is refused by the database. */
export function clipText(value: string, max: number): string {
  if (value.length <= max) return value;
  const cut = value.slice(0, max);
  return /[\uD800-\uDBFF]$/.test(cut) ? cut.slice(0, -1) : cut;
}

type CatalogSongLike = { title: string; artist: string; album?: string; artwork: string; url: string };

/** A search result as a gift can hold it: names cut to fit, a cover or store link too long to keep left out. */
export function fitCatalogSong<T extends CatalogSongLike>(song: T): T {
  return {
    ...song,
    title: clipText(song.title, MUSIC_TEXT_MAX),
    artist: clipText(song.artist, MUSIC_TEXT_MAX),
    album: song.album === undefined ? undefined : clipText(song.album, MUSIC_TEXT_MAX),
    artwork: song.artwork.length > MUSIC_URL_MAX ? "" : song.artwork,
    url: song.url.length > MUSIC_URL_MAX ? "" : song.url,
  };
}

/**
 * 2 Jan 2027: a gift was duplicated in My gifts and the first one deleted. The copy's photos went with
 * it, and the copy could no longer be saved or sent ("One of its files can't be used any more").
 * A copy now gets its own files, and a gift about to go hands over what older copies still share.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Json } from "@/lib/supabase/types";
import { FakeDb } from "./helpers/fake-db";

vi.mock("server-only", () => ({}));
const { giveCopyItsFiles, handOverFiles, pathsOthersUse } = await import("@/lib/gift/own-files");

const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const C = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const THEIRS = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const at = (gift: string, file: string) => `gifts/${gift}/${file}`;

let fake: FakeDb;
let files: Map<string, string>;
let broken: string | null;
let onCopy: () => void;
let admin: Parameters<typeof giveCopyItsFiles>[0];
const dataOf = (id: string) => fake.rows("gifts").find((g) => g.id === id)!.data as { photos: { url: string }[] } & Record<string, unknown>;
const urls = (id: string) => dataOf(id).photos.map((p) => p.url);

beforeEach(() => {
  broken = null;
  onCopy = () => {};
  const photos = [{ id: "one", url: at(A, "one.webp") }, { id: "two", url: at(A, "two.jpg") }];
  const data = { photos, music: { source: "upload", url: at(A, "song.mp3") }, video: { url: at(A, "clip.mp4"), poster: at(A, "clipp.webp") }, fields: { cover: [at(A, "one.webp")] }, message: "gifts/ are nice" };
  files = new Map(["one.webp", "two.jpg", "song.mp3", "clip.mp4", "clipp.webp"].map((f) => [at(A, f), `A:${f}`]));
  files.set(at(THEIRS, "secret.webp"), "theirs");
  fake = new FakeDb({
    gifts: [
      { id: A, user_id: "me", updated_at: "1", data },
      { id: B, user_id: "me", updated_at: "1", data: structuredClone(data) },
      { id: THEIRS, user_id: "them", updated_at: "1", data: { photos: [{ id: "s", url: at(THEIRS, "secret.webp") }] } },
    ],
  });
  admin = {
    from: (table: string) => fake.db.from(table as never),
    storage: {
      from: (bucket: string) => ({
        copy: async (from: string, to: string) => {
          onCopy();
          if (broken && from.endsWith(broken)) return { data: null, error: { message: "Service unavailable" } };
          const body = files.get(`${bucket}/${from}`);
          if (body === undefined) return { data: null, error: { message: "Object not found" } };
          if (files.has(`${bucket}/${to}`)) return { data: null, error: { message: "The resource already exists" } };
          files.set(`${bucket}/${to}`, body);
          return { data: { path: to }, error: null };
        },
        remove: async (keys: string[]) => (keys.forEach((key) => files.delete(`${bucket}/${key}`)), { data: [], error: null }),
      }),
    },
  } as unknown as typeof admin;
});

describe("a copy of a gift", () => {
  const give = (data: Json = dataOf(B) as Json) => giveCopyItsFiles(admin, { userId: "me", giftId: B, data });

  it("gets every file in its own folder, whichever field holds it, and the first gift keeps its own", async () => {
    await give();
    expect(JSON.stringify(dataOf(B))).not.toContain(A);
    expect(urls(B)).toEqual([at(B, "one.webp"), at(B, "two.jpg")]);
    expect(dataOf(B)).toMatchObject({ music: { url: at(B, "song.mp3") }, video: { url: at(B, "clip.mp4"), poster: at(B, "clipp.webp") }, fields: { cover: [at(B, "one.webp")] }, message: "gifts/ are nice" });
    expect(files.get(at(B, "two.jpg"))).toBe("A:two.jpg");
    expect(urls(A)).toEqual([at(A, "one.webp"), at(A, "two.jpg")]);
  });

  it("never takes a file out of somebody else's gift", async () => {
    await give({ photos: [{ id: "s", url: at(THEIRS, "secret.webp") }] });
    expect([...files.keys()].filter((key) => key.includes(B))).toEqual([]);
  });

  it("goes on sharing a file that couldn't be copied", async () => {
    broken = "two.jpg";
    await give();
    expect(urls(B)).toEqual([at(B, "one.webp"), at(A, "two.jpg")]);
  });
});

describe("a gift about to be deleted", () => {
  const hand = () => handOverFiles(admin, { userId: "me", giftId: A });

  it("hands its files to a copy that still uses them, and nothing to gifts that don't", async () => {
    expect(await hand()).toEqual({ errors: [] });
    expect(JSON.stringify(dataOf(B))).not.toContain(A);
    for (const url of urls(B)) expect(files.has(url)).toBe(true);
    expect(urls(THEIRS)).toEqual([at(THEIRS, "secret.webp")]);
  });

  it("keeps both of two different files with one name: the copy's own crop, and the photo it was", async () => {
    dataOf(B).photos[0].url = at(B, "one.webp");
    files.set(at(B, "one.webp"), "B's crop");
    expect(await hand()).toEqual({ errors: [] });
    expect(files.get(urls(B)[0])).toBe("B's crop");
    expect(dataOf(B).fields).toEqual({ cover: [at(B, "one_2.webp")] });
    expect(files.get(at(B, "one_2.webp"))).toBe("A:one.webp");
  });

  it("stays when a copy's file couldn't be kept", async () => {
    broken = "song.mp3";
    expect((await hand()).errors).toHaveLength(1);
    expect(urls(B)).toEqual([at(A, "one.webp"), at(A, "two.jpg")]);
    // And the next try, with half of the files there already, finishes it.
    broken = null;
    expect(await hand()).toEqual({ errors: [] });
    expect(JSON.stringify(dataOf(B))).not.toContain(A);
  });

  it("isn't held up by a file that was gone before", async () => {
    files.delete(at(A, "two.jpg"));
    expect(await hand()).toEqual({ errors: [] });
    expect(urls(B)).toEqual([at(B, "one.webp"), at(A, "two.jpg")]);
  });

  it("doesn't write over what the copy's sender saved meanwhile", async () => {
    let once = true;
    onCopy = () => {
      if (!once) return;
      once = false;
      Object.assign(fake.rows("gifts").find((g) => g.id === B)!, { updated_at: "2", data: { ...dataOf(B), message: "New words" } });
    };
    expect(await hand()).toEqual({ errors: [] });
    expect(dataOf(B).message).toBe("New words");
    expect(JSON.stringify(dataOf(B))).not.toContain(A);
  });

  it("finds the copies among hundreds of gifts", async () => {
    fake.tables.gifts = [...Array.from({ length: 450 }, (_, i) => ({ id: `0${String(i).padStart(7, "0")}-0000-4000-8000-000000000000`, user_id: "me", updated_at: "1", data: {} })), ...fake.rows("gifts"), { id: C, user_id: "me", updated_at: "1", data: { photos: [{ id: "one", url: at(A, "one.webp") }] } }];
    expect([...(await pathsOthersUse(admin, "me", A)).paths]).toHaveLength(5);
    expect(await hand()).toEqual({ errors: [] });
    expect(urls(C)).toEqual([at(C, "one.webp")]);
  });
});

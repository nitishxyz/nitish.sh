import { type CollectionEntry, getCollection } from "astro:content";
import { BLOG_BASE, type PostLink, postTint } from "./projects";

export function readingMinutes(body: string | undefined): number {
  const words = body?.split(/\s+/).length ?? 0;
  return Math.max(1, Math.ceil(words / 200));
}

/** Every post, newest first, with the entry itself for pages that render it. */
export async function allPosts(): Promise<{ entry: CollectionEntry<"blog">; link: PostLink }[]> {
  const posts = (await getCollection("blog")).sort((a, b) => a.data.pubDate.valueOf() - b.data.pubDate.valueOf());
  return posts
    .map((entry, i) => ({
      entry,
      link: {
        id: entry.id,
        title: entry.data.title,
        description: entry.data.description,
        href: `${BLOG_BASE}/${entry.id}/`,
        date: entry.data.pubDate.toLocaleDateString("en-us", { year: "numeric", month: "short" }),
        minutes: readingMinutes(entry.body),
        tint: postTint(i),
      },
    }))
    .reverse();
}

/** The latest posts, as plain data for a React page (call from an .astro file). */
export async function latestPosts(count = 4): Promise<PostLink[]> {
  return (await allPosts()).slice(0, count).map((p) => p.link);
}

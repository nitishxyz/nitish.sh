import { SITE_TITLE, SITE_URL } from "../consts";
import { contact, flagships, HOME_DESCRIPTION } from "./projects";

/** Structured data (schema.org JSON-LD) for the lab pages. URLs are the live ones. */

const abs = (path: string) => new URL(path, SITE_URL).toString();

export const person = {
  "@type": "Person",
  "@id": `${SITE_URL}/#nitish`,
  name: SITE_TITLE,
  url: SITE_URL,
  jobTitle: "Senior Software Engineer",
  email: `mailto:${contact.email}`,
  sameAs: contact.socials.map((s) => s.url),
  knowsAbout: ["React Native", "Expo", "TypeScript", "Rust", "Swift", "Node.js", "PostgreSQL", "AI agents"],
};

const website = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#site`,
  name: SITE_TITLE,
  url: SITE_URL,
  description: HOME_DESCRIPTION,
  inLanguage: "en",
  author: { "@id": person["@id"] },
};

/** The homepage: who this is, the site, and the projects shown on it. */
export function homeData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      website,
      { "@type": "ProfilePage", "@id": `${SITE_URL}/#profile`, url: SITE_URL, name: SITE_TITLE, isPartOf: { "@id": website["@id"] }, mainEntity: person },
      {
        "@type": "ItemList",
        name: "Projects",
        itemListElement: flagships.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "CreativeWork",
            name: p.name,
            description: p.line,
            ...(p.url ? { url: p.url } : {}),
            creator: { "@id": person["@id"] },
          },
        })),
      },
    ],
  };
}

const crumbs = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});

export function blogData(description: string, posts: { title: string; description: string; path: string; published: Date }[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${abs("/blog/")}#blog`,
        name: `${SITE_TITLE}: Writing`,
        description,
        url: abs("/blog/"),
        inLanguage: "en",
        author: { "@id": person["@id"] },
        blogPost: posts.map((p) => ({
          "@type": "BlogPosting",
          headline: p.title,
          description: p.description,
          datePublished: p.published.toISOString(),
          url: abs(p.path),
        })),
      },
      person,
      crumbs([
        ["Home", "/"],
        ["Writing", "/blog/"],
      ]),
    ],
  };
}

export function postData(post: {
  title: string;
  description: string;
  path: string;
  image: string;
  published: Date;
  modified: Date;
  words: number;
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        image: [post.image],
        datePublished: post.published.toISOString(),
        dateModified: post.modified.toISOString(),
        wordCount: post.words,
        inLanguage: "en",
        author: { "@id": person["@id"] },
        publisher: { "@id": person["@id"] },
        isPartOf: { "@id": `${abs("/blog/")}#blog` },
        mainEntityOfPage: abs(post.path),
        url: abs(post.path),
      },
      person,
      crumbs([
        ["Home", "/"],
        ["Writing", "/blog/"],
        [post.title, post.path],
      ]),
    ],
  };
}

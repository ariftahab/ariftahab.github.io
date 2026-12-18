import { getCollection } from "astro:content";
import type { Lang } from "./i18n";

export const NAME = "Arif Taha Bülbül";
export const EMAIL = "ariftahabulbul@gmail.com";
export const GITHUB = "https://github.com/ariftahab";
export const LINKEDIN = "https://www.linkedin.com/in/arif-taha-b%C3%BClb%C3%BCl-824a451b4/";
export const LINKEDIN_LABEL = "linkedin.com/in/arif-taha-bülbül";
export const TWITTER = "https://x.com/ariftahab";

/** Prefixes a site path with the configured base (e.g. "/" or "/blog"). */
export function u(path = ""): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}/${path.replace(/^\//, "")}`;
}

/** Content collections per language: Turkish in src/content/{projeler,yazilar}, English in src/content/en/. */
const COLLECTIONS = {
  tr: { projects: "projeler", posts: "yazilar" },
  en: { projects: "projects", posts: "posts" },
} as const;

/** Published posts, newest first. Drafts are visible only in `astro dev`. */
export async function getPosts(lang: Lang) {
  const posts = await getCollection(COLLECTIONS[lang].posts, (p) => import.meta.env.DEV || !p.data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getProjects(lang: Lang) {
  const projects = await getCollection(COLLECTIONS[lang].projects);
  return projects.sort((a, b) => a.data.order - b.data.order);
}

/** "https://github.com/owner/repo" -> "owner/repo" */
export function repoOf(github: string): string | undefined {
  return github.match(/github\.com\/([^/]+\/[^/#?]+)/)?.[1]?.replace(/\.git$/, "");
}

const starCache = new Map<string, Promise<number | undefined>>();

/** Star count of a public repo at build time. Never fails the build: returns undefined when GitHub is unreachable. */
export function getStars(repo: string): Promise<number | undefined> {
  if (!starCache.has(repo)) {
    const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    starCache.set(
      repo,
      fetch(`https://api.github.com/repos/${repo}`, { headers })
        .then((r) => (r.ok ? r.json() : undefined))
        .then((d) => (typeof d?.stargazers_count === "number" ? d.stargazers_count : undefined))
        .catch(() => undefined),
    );
  }
  return starCache.get(repo)!;
}

export type Post =Awaited<ReturnType<typeof getPosts>>[number];
export type Project = Awaited<ReturnType<typeof getProjects>>[number];

/** 2026-10-05 -> "2026.10" */
export function shortDate(d: Date): string {
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}`;
}

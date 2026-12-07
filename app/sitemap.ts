import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { SERVICE_PAGES } from "@/lib/servicePages";

const SITE_URL = "https://akluxnails.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/prices`, changeFrequency: "weekly", priority: 0.9 },
    ...Object.keys(SERVICE_PAGES).map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    { url: `${SITE_URL}/nail-salon-downtown-san-diego`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/russian-manicure-course`, lastModified: "2026-11-22", changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/careers`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/privacy-policy`, changeFrequency: "yearly", priority: 0.2 },
    ...posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: p.updated ?? p.date,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

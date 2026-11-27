import type { MetadataRoute } from "next";

import { projects } from "@/content/catalog";
import { locales } from "@/i18n/locales";
import { disciplineOrder, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = ["", "/projects", "/resume", "/contact", "/unity/models", ...disciplineOrder.map((id) => `/${id}`)];
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    for (const path of paths) {
      entries.push({
        url: `${base}/${locale}${path}`,
        changeFrequency: "weekly",
        priority: path === "" ? 1 : 0.7,
      });
    }
    for (const project of projects) {
      const prefix = project.category === "unity" ? "unity" : project.category === "unreal" ? "unreal" : "projects";
      entries.push({
        url: `${base}/${locale}/${prefix}/${project.slug}`,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }
  return entries;
}

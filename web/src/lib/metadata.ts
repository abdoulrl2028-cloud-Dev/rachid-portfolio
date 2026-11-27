import type { Metadata } from "next";

import type { Locale } from "@/i18n/locales";
import { locales } from "@/i18n/locales";
import { siteUrl } from "@/lib/site";

export function pageMetadata(locale: Locale, title: string, description: string, path = ""): Metadata {
  const base = siteUrl();
  const url = `${base}/${locale}${path}`;
  const languages = Object.fromEntries(locales.map((item) => [item, `${base}/${item}${path}`]));
  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      title,
      description,
      url,
      siteName: "Rachid | Software Engineer & Game Developer",
      locale,
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

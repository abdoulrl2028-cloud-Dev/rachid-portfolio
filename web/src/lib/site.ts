import type { Locale } from "@/i18n/locales";

export const profiles = {
  github: "https://github.com/abdoulrl2028-cloud-Dev",
  linkedin: "https://www.linkedin.com/in/rachid-lengane-8404b33b5/",
} as const;

export const disciplineOrder = [
  "backend",
  "frontend",
  "fullstack",
  "unity",
  "unreal",
  "mobile",
  "ai",
  "devops",
  "security",
] as const;

export type DisciplineId = (typeof disciplineOrder)[number];

export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured && !configured.includes("localhost")) return configured;
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (production) return `https://${production}`;
  const deployment = process.env.VERCEL_URL;
  if (deployment) return `https://${deployment}`;
  return configured || "http://localhost:3000";
}

export function localizedPath(locale: Locale, path = ""): string {
  return `/${locale}${path}`;
}

export function switchLocale(pathname: string, locale: Locale): string {
  const parts = pathname.split("/");
  if (parts.length > 1) parts[1] = locale;
  const next = parts.join("/");
  return next.startsWith("/") ? next : `/${locale}`;
}

export function apiBase(): string {
  return process.env.API_INTERNAL_URL || "http://127.0.0.1:8000";
}

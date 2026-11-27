"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import type { Category, Localized, Status } from "@/content/types";
import { categories, statuses } from "@/content/types";
import { serviceIds } from "@/content/catalog";
import { isLocale } from "@/i18n/locales";
import { adminFetch } from "@/lib/api";
import { apiBase } from "@/lib/site";

export type ContactState = {
  status: "idle" | "success" | "error";
  code?: string;
  emailed?: boolean;
};

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 12,
};

function localeOf(value: FormDataEntryValue | null): string {
  const locale = String(value || "en");
  return isLocale(locale) ? locale : "en";
}

export async function submitContact(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const service = String(formData.get("service") || "");
  const description = String(formData.get("description") || "").trim();
  const started = Number(formData.get("started_at") || 0);
  if (name.length < 2) return { status: "error", code: "invalid_name" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", code: "invalid_email" };
  if (!serviceIds.includes(service as (typeof serviceIds)[number])) {
    return { status: "error", code: "invalid_service" };
  }
  if (description.length < 20) return { status: "error", code: "invalid_description" };
  if (!Number.isFinite(started)) return { status: "error", code: "invalid_timing" };

  try {
    const response = await fetch(`${apiBase()}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        company: String(formData.get("company") || "").trim(),
        service,
        budget: String(formData.get("budget") || "").trim(),
        description,
        company_website: String(formData.get("company_website") || ""),
        started_at: started,
      }),
      cache: "no-store",
    });
    if (response.status === 429) return { status: "error", code: "rate_limited" };
    if (response.status === 400) {
      const body = (await response.json()) as { detail?: string };
      return { status: "error", code: body.detail === "rejected" ? "rejected" : "invalid_timing" };
    }
    if (!response.ok) return { status: "error", code: "invalid_request" };
    const body = (await response.json()) as { emailed?: boolean };
    return { status: "success", emailed: Boolean(body.emailed) };
  } catch {
    return { status: "error", code: "unavailable" };
  }
}

export async function loginAction(formData: FormData) {
  const locale = localeOf(formData.get("locale"));
  const response = await fetch(`${apiBase()}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
    }),
    cache: "no-store",
  }).catch(() => null);
  if (!response) redirect(`/${locale}/admin/login?error=offline`);
  if (!response.ok) redirect(`/${locale}/admin/login?error=1`);
  const body = (await response.json()) as { token: string };
  const jar = await cookies();
  jar.set("admin_session", body.token, cookieOptions);
  redirect(`/${locale}/admin`);
}

export async function logoutAction(formData: FormData) {
  const locale = localeOf(formData.get("locale"));
  const jar = await cookies();
  jar.delete("admin_session");
  redirect(`/${locale}/admin/login`);
}

function localized(formData: FormData, name: string): Localized | null {
  const value = {
    en: String(formData.get(`${name}_en`) || "").trim(),
    pt: String(formData.get(`${name}_pt`) || "").trim(),
    fr: String(formData.get(`${name}_fr`) || "").trim(),
  };
  if (!value.en && !value.pt && !value.fr) return null;
  return {
    en: value.en || value.pt || value.fr,
    pt: value.pt || value.en || value.fr,
    fr: value.fr || value.en || value.pt,
  };
}

function list(formData: FormData, name: string): string[] {
  return String(formData.get(name) || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function saveProjectAction(formData: FormData) {
  const locale = localeOf(formData.get("locale"));
  const original = String(formData.get("original_slug") || "");
  const category = String(formData.get("category") || "") as Category;
  const status = String(formData.get("status") || "") as Status;
  const tags = list(formData, "tags");
  const payload = {
    slug: String(formData.get("slug") || "").trim(),
    title: String(formData.get("title") || "").trim(),
    category,
    tags: tags.length ? tags : [category],
    status,
    featured: formData.get("featured") === "on",
    technologies: list(formData, "technologies"),
    github: String(formData.get("github") || "").trim() || null,
    demo: String(formData.get("demo") || "").trim() || null,
    trailer: String(formData.get("trailer") || "").trim() || null,
    image: String(formData.get("image") || "").trim() || null,
    summary: localized(formData, "summary"),
    architecture: localized(formData, "architecture"),
    features: localized(formData, "features"),
    challenges: localized(formData, "challenges"),
    tests: localized(formData, "tests"),
    gameplay: localized(formData, "gameplay"),
    systems: localized(formData, "systems"),
    platforms: localized(formData, "platforms"),
    disclaimer: localized(formData, "disclaimer"),
  };
  if (!payload.summary || !categories.includes(category) || !statuses.includes(status)) {
    redirect(`/${locale}/admin/projects/${original || "new"}?error=1`);
  }
  const path = original ? `/api/projects/${original}` : "/api/projects";
  const response = await adminFetch(path, {
    method: original ? "PUT" : "POST",
    body: JSON.stringify(payload),
  }).catch(() => null);
  if (!response?.ok) redirect(`/${locale}/admin/projects/${original || "new"}?error=1`);
  redirect(`/${locale}/admin/projects/${payload.slug}?saved=1`);
}

export async function deleteProjectAction(formData: FormData) {
  const locale = localeOf(formData.get("locale"));
  const slug = String(formData.get("slug") || "");
  if (formData.get("confirm") !== "on") redirect(`/${locale}/admin/projects/${slug}?error=1`);
  const response = await adminFetch(`/api/projects/${slug}`, { method: "DELETE" }).catch(() => null);
  if (!response?.ok) redirect(`/${locale}/admin/projects/${slug}?error=1`);
  redirect(`/${locale}/admin`);
}

export async function markMessageAction(formData: FormData) {
  const locale = localeOf(formData.get("locale"));
  const id = String(formData.get("id") || "");
  await adminFetch(`/api/messages/${id}`, { method: "PATCH" }).catch(() => null);
  redirect(`/${locale}/admin/messages`);
}

export async function saveResumeAction(formData: FormData) {
  const locale = localeOf(formData.get("locale"));
  const response = await adminFetch("/api/resume", {
    method: "PUT",
    body: String(formData.get("resume") || ""),
  }).catch(() => null);
  redirect(`/${locale}/admin/resume?${response?.ok ? "saved=1" : "error=1"}`);
}

export async function saveSkillsAction(formData: FormData) {
  const locale = localeOf(formData.get("locale"));
  const groups = String(formData.get("skills") || "")
    .split("\n\n")
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const [idLine, ...lines] = block.split("\n");
      return {
        id: idLine.trim(),
        items: lines
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [name, evidence] = line.split("|");
            return { name: (name || "").trim(), evidence: (evidence || "").trim() };
          }),
      };
    });
  const response = await adminFetch("/api/skills", {
    method: "PUT",
    body: JSON.stringify({ groups }),
  }).catch(() => null);
  redirect(`/${locale}/admin/skills?${response?.ok ? "saved=1" : "error=1"}`);
}

export async function uploadAction(formData: FormData) {
  const locale = localeOf(formData.get("locale"));
  const slug = String(formData.get("slug") || "new");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) redirect(`/${locale}/admin/projects/${slug}?error=1`);
  const body = new FormData();
  body.set("file", file);
  const response = await adminFetch("/api/uploads", { method: "POST", body }).catch(() => null);
  if (!response?.ok) redirect(`/${locale}/admin/projects/${slug}?error=1`);
  const payload = (await response.json()) as { url: string };
  redirect(`/${locale}/admin/projects/${slug}?uploaded=${encodeURIComponent(payload.url)}`);
}

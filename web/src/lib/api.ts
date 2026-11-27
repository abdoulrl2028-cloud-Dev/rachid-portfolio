import { cookies } from "next/headers";

import { projects, resumeContent, skillGroups } from "@/content/catalog";
import type { Project, ResumeContent, SkillGroup } from "@/content/types";
import { apiBase } from "@/lib/site";

async function readJson<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const response = await fetch(`${apiBase()}${path}`, {
      ...init,
      cache: "no-store",
      signal: AbortSignal.timeout(1200),
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function loadProjects(): Promise<Project[]> {
  const remote = await readJson<Project[]>("/api/projects");
  if (!remote) return projects;
  const order = new Map(projects.map((project, index) => [project.slug, index]));
  return [...remote].sort(
    (left, right) =>
      (order.get(left.slug) ?? 1000) - (order.get(right.slug) ?? 1000) ||
      left.title.localeCompare(right.title),
  );
}

export async function loadProject(slug: string): Promise<Project | null> {
  const remote = await readJson<Project>(`/api/projects/${slug}`);
  if (remote) return remote;
  return projects.find((project) => project.slug === slug) ?? null;
}

export async function loadResume(): Promise<ResumeContent> {
  return (await readJson<ResumeContent>("/api/resume")) ?? resumeContent;
}

export async function loadSkills(): Promise<SkillGroup[]> {
  const remote = await readJson<{ groups: SkillGroup[] }>("/api/skills");
  return remote?.groups ?? skillGroups;
}

export async function adminFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const jar = await cookies();
  const token = jar.get("admin_session")?.value;
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${apiBase()}${path}`, { ...init, headers, cache: "no-store" });
}

export async function adminEmail(): Promise<string | null> {
  try {
    const response = await adminFetch("/api/auth/me");
    if (!response.ok) return null;
    const body = (await response.json()) as { email?: string };
    return body.email ?? null;
  } catch {
    return null;
  }
}

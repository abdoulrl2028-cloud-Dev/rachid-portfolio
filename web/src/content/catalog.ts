import projectsJson from "./projects.json";
import resumeJson from "./resume.json";
import skillsJson from "./skills.json";
import type { Category, Project, ResumeContent, SkillGroup } from "./types";

export const projects = projectsJson as Project[];
export const resumeContent = resumeJson as ResumeContent;
export const skillGroups = (skillsJson as { groups: SkillGroup[] }).groups;

export const serviceIds = [
  "backend",
  "frontend",
  "fullstack",
  "unity",
  "unreal",
  "mobile",
  "ai",
  "consulting",
] as const;

export function filterProjects(source: Project[], category: string, query: string): Project[] {
  const needle = query.trim().toLowerCase();
  return source.filter((project) => {
    const categoryMatch =
      category === "all" ||
      project.category === category ||
      project.tags.includes(category as Category);
    if (!categoryMatch) return false;
    if (!needle) return true;
    const haystack = [project.title, project.slug, ...project.technologies, project.summary.en, project.summary.pt, project.summary.fr]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
}

export function projectHref(locale: string, project: Project): string {
  if (project.category === "unity") return `/${locale}/unity/${project.slug}`;
  if (project.category === "unreal") return `/${locale}/unreal/${project.slug}`;
  return `/${locale}/projects/${project.slug}`;
}

export function textOf(value: { en: string; pt: string; fr: string } | null, locale: "en" | "pt" | "fr"): string | null {
  if (!value) return null;
  return value[locale];
}

import { notFound } from "next/navigation";

import { CaseStudy } from "@/components/case-study";
import { projects } from "@/content/catalog";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { loadProject } from "@/lib/api";
import { pageMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return projects.filter((project) => project.category === "unreal").map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const project = await loadProject(slug);
  if (!project || project.category !== "unreal") return {};
  return pageMetadata(locale, project.title, project.summary[locale], `/unreal/${slug}`);
}

export default async function UnrealProjectPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const project = await loadProject(slug);
  if (!project || project.category !== "unreal") notFound();
  return <CaseStudy project={project} locale={locale} dictionary={getDictionary(locale)} />;
}

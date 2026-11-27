import { notFound } from "next/navigation";

import { PageIntro } from "@/components/case-study";
import { ProjectCard } from "@/components/project-card";
import { categories } from "@/content/types";
import { filterProjects } from "@/content/catalog";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { loadProjects } from "@/lib/api";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return pageMetadata(locale, dictionary.projectsPage.title, dictionary.projectsPage.text, "/projects");
}

export default async function ProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const category = categories.includes(query.category as (typeof categories)[number]) ? query.category || "all" : "all";
  const q = query.q || "";
  const visible = filterProjects(await loadProjects(), category, q);
  return (
    <>
      <PageIntro title={dictionary.projectsPage.title} text={dictionary.projectsPage.text} />
      <form className="card-actions" action={`/${locale}/projects`}>
        <label>
          {dictionary.projectsPage.search}
          <input name="q" defaultValue={q} />
        </label>
        <button className="btn btn-primary" type="submit">
          {dictionary.projectsPage.submit}
        </button>
      </form>
      <div className="card-actions">
        {(["all", ...categories] as const).map((item) => (
          <a
            key={item}
            className={item === category ? "btn btn-primary" : "btn btn-secondary"}
            href={`/${locale}/projects?category=${item}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
          >
            {dictionary.categories[item]}
          </a>
        ))}
      </div>
      {visible.length === 0 ? <p className="notice">{dictionary.projectsPage.empty}</p> : null}
      <div className="grid section">
        {visible.map((project) => (
          <ProjectCard key={project.slug} project={project} locale={locale} dictionary={dictionary} />
        ))}
      </div>
    </>
  );
}

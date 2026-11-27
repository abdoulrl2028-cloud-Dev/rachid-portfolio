import Link from "next/link";
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/case-study";
import { ProjectCard } from "@/components/project-card";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { loadProjects, loadSkills } from "@/lib/api";
import type { DisciplineId } from "@/lib/site";

export async function DisciplineScreen({
  locale,
  discipline,
}: {
  locale: string;
  discipline: DisciplineId;
}) {
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const copy = dictionary.disciplines[discipline];
  const projects = (await loadProjects()).filter(
    (project) => project.category === discipline || project.tags.includes(discipline),
  );
  const skills = (await loadSkills()).find((group) => group.id === discipline);
  return (
    <>
      <PageIntro eyebrow={dictionary.categories[discipline]} title={copy.title} text={copy.intro}>
        {discipline === "unity" ? (
          <Link className="btn btn-secondary" href={`/${locale}/unity/models`}>
            {dictionary.nav.models}
          </Link>
        ) : null}
      </PageIntro>
      <p className="quiet">{dictionary.evidence.legend}</p>
      <ul className="tech-list">
        {skills?.items.map((item) => (
          <li key={item.name}>
            {item.name} · {dictionary.evidence[item.evidence]}
          </li>
        ))}
      </ul>
      <div className="grid section">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} locale={locale} dictionary={dictionary} />
        ))}
      </div>
    </>
  );
}

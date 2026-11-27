import type { ReactNode } from "react";

import type { Localized, Project } from "@/content/types";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/locales";

function Block({
  title,
  value,
  locale,
  empty,
}: {
  title: string;
  value: Localized | null;
  locale: Locale;
  empty: string;
}) {
  return (
    <section>
      <h2>{title}</h2>
      <p>{value ? value[locale] : empty}</p>
    </section>
  );
}

export function CaseStudy({
  project,
  locale,
  dictionary,
}: {
  project: Project;
  locale: Locale;
  dictionary: Dictionary;
}) {
  const planned = project.status === "planned";
  return (
    <article className="case-study">
      <p className="eyebrow">{dictionary.categories[project.category]}</p>
      <h1>{project.title}</h1>
      <p className="lede">{project.summary[locale]}</p>
      {planned ? <p className="notice">{dictionary.caseStudy.notPlannedBuild}</p> : null}
      {project.disclaimer ? <p className="notice">{project.disclaimer[locale]}</p> : null}
      <div className="meta-row">
        <span className={`badge status-${project.status}`}>{dictionary.status[project.status]}</span>
        {project.technologies.map((item) => (
          <span key={item} className="chip">
            {item}
          </span>
        ))}
      </div>
      <div className="card-actions">
        {project.github ? (
          <a className="btn btn-primary" href={project.github} target="_blank" rel="noopener noreferrer">
            {dictionary.projectsPage.repository}
          </a>
        ) : null}
        {project.demo ? (
          <a className="btn btn-secondary" href={project.demo} target="_blank" rel="noopener noreferrer">
            {dictionary.projectsPage.demo}
          </a>
        ) : null}
      </div>
      {project.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="case-image" src={project.image} alt={project.title} />
      ) : (
        <p className="quiet">{dictionary.caseStudy.noScreenshots}</p>
      )}
      <div className="study-grid">
        <Block title={dictionary.caseStudy.architecture} value={project.architecture} locale={locale} empty={dictionary.caseStudy.notDocumented} />
        <Block title={dictionary.caseStudy.features} value={project.features} locale={locale} empty={dictionary.caseStudy.notDocumented} />
        <Block title={dictionary.caseStudy.challenges} value={project.challenges} locale={locale} empty={dictionary.caseStudy.notDocumented} />
        <Block title={dictionary.caseStudy.tests} value={project.tests} locale={locale} empty={dictionary.caseStudy.notDocumented} />
        <Block title={dictionary.caseStudy.gameplay} value={project.gameplay} locale={locale} empty={dictionary.caseStudy.notDocumented} />
        <Block title={dictionary.caseStudy.systems} value={project.systems} locale={locale} empty={dictionary.caseStudy.notDocumented} />
        <Block title={dictionary.caseStudy.platforms} value={project.platforms} locale={locale} empty={dictionary.caseStudy.notDocumented} />
        <section>
          <h2>{dictionary.caseStudy.trailer}</h2>
          {project.trailer ? (
            <video controls preload="none" src={project.trailer}>
              <track kind="captions" />
            </video>
          ) : (
            <p>{dictionary.caseStudy.noTrailer}</p>
          )}
        </section>
      </div>
    </article>
  );
}

export function PageIntro({ eyebrow, title, text, children }: { eyebrow?: string; title: string; text: string; children?: ReactNode }) {
  return (
    <header className="page-intro">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h1>{title}</h1>
      <p className="lede">{text}</p>
      {children}
    </header>
  );
}

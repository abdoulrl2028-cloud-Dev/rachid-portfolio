import Link from "next/link";

import { projectHref } from "@/content/catalog";
import type { Project } from "@/content/types";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/locales";

export function ProjectCard({
  project,
  locale,
  dictionary,
}: {
  project: Project;
  locale: Locale;
  dictionary: Dictionary;
}) {
  return (
    <article className="card project-card">
      <div className="cover" aria-hidden="true">
        <span>{project.title.slice(0, 1)}</span>
        <small>{project.image ? "" : dictionary.projectsPage.noScreenshot}</small>
      </div>
      {project.image ? (
        // Remote screenshots are only rendered when an admin published a real file or https URL.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.image} alt="" className="cover-image" />
      ) : null}
      <div className="card-body">
        <div className="meta-row">
          <span className={`badge status-${project.status}`}>{dictionary.status[project.status]}</span>
          <span>{dictionary.categories[project.category]}</span>
        </div>
        <h3>
          <Link href={projectHref(locale, project)}>{project.title}</Link>
        </h3>
        <p>{project.summary[locale]}</p>
        <ul className="tech-list">
          {project.technologies.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="card-actions">
          <Link className="btn btn-secondary" href={projectHref(locale, project)}>
            {dictionary.projectsPage.caseStudy}
          </Link>
          {project.github ? (
            <a className="btn btn-secondary" href={project.github} target="_blank" rel="noopener noreferrer">
              {dictionary.projectsPage.repository}
            </a>
          ) : null}
          {project.demo ? (
            <a className="btn btn-primary" href={project.demo} target="_blank" rel="noopener noreferrer">
              {dictionary.projectsPage.demo}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

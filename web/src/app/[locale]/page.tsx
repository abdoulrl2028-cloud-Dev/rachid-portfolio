import Link from "next/link";

import { HeroVisual } from "@/components/hero-visual";
import { ProjectCard } from "@/components/project-card";
import { SocialLinks } from "@/components/social-links";
import { serviceIds } from "@/content/catalog";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { pageMetadata } from "@/lib/metadata";
import { loadProjects } from "@/lib/api";
import { disciplineOrder, profiles } from "@/lib/site";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return pageMetadata(locale, dictionary.hero.name, dictionary.hero.description);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const projects = await loadProjects();
  const featured = projects.filter((project) => project.featured).slice(0, 6);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Abdoul Rachid Lengane",
    jobTitle: dictionary.hero.title,
    url: `/${locale}`,
    address: { "@type": "PostalAddress", addressLocality: "São Paulo", addressCountry: "BR" },
    sameAs: [profiles.github, profiles.linkedin],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div>
          <p className="eyebrow">{dictionary.hero.kicker}</p>
          <h1>{dictionary.hero.name}</h1>
          <p className="lede">{dictionary.hero.title}</p>
          <p>{dictionary.hero.description}</p>
          <div className="card-actions">
            <Link className="btn btn-primary" href={`/${locale}/projects`}>
              {dictionary.hero.viewProjects}
            </Link>
            <a className="btn btn-secondary" href={`/cv?lang=${locale}`}>
              {dictionary.hero.downloadCv}
            </a>
            <Link className="btn btn-secondary" href={`/${locale}/contact?intent=hire`}>
              {dictionary.hero.hire}
            </Link>
            <Link className="btn btn-secondary" href={`/${locale}/contact`}>
              {dictionary.hero.contact}
            </Link>
          </div>
          <SocialLinks githubLabel={dictionary.hero.github} linkedinLabel={dictionary.hero.linkedin} />
        </div>
        <HeroVisual
          sceneLabel={dictionary.hero.scene}
          fallbackLabel={dictionary.hero.fallback}
          staticLabel={dictionary.hero.useStatic}
          webglLabel={dictionary.hero.use3d}
        />
      </section>
      <section className="counts" aria-label="Catalog">
        <article className="card">
          <strong>{projects.filter((project) => project.github).length}</strong>
          {dictionary.home.counts.repositories}
        </article>
        <article className="card">
          <strong>{projects.filter((project) => project.demo).length}</strong>
          {dictionary.home.counts.demos}
        </article>
        <article className="card">
          <strong>{projects.filter((project) => project.status === "planned").length}</strong>
          {dictionary.home.counts.planned}
        </article>
      </section>
      <section className="section">
        <h2>{dictionary.home.disciplinesTitle}</h2>
        <p className="lede">{dictionary.home.disciplinesText}</p>
        <div className="grid">
          {disciplineOrder.map((id) => (
            <Link key={id} className="card" href={`/${locale}/${id}`}>
              <h3>{dictionary.categories[id]}</h3>
              <p>{dictionary.disciplines[id].intro}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="section">
        <h2>{dictionary.home.featuredTitle}</h2>
        <p className="lede">{dictionary.home.featuredText}</p>
        <div className="grid">
          {featured.map((project) => (
            <ProjectCard key={project.slug} project={project} locale={locale as Locale} dictionary={dictionary} />
          ))}
        </div>
      </section>
      <section className="section">
        <h2>{dictionary.home.servicesTitle}</h2>
        <p className="lede">{dictionary.home.servicesText}</p>
        <div className="card-actions">
          {serviceIds.map((id) => (
            <Link key={id} className="btn btn-secondary" href={`/${locale}/contact?service=${id}`}>
              {dictionary.contact.services[id]}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

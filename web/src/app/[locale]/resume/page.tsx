import Link from "next/link";
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/case-study";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { loadResume, loadSkills } from "@/lib/api";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return pageMetadata(locale, dictionary.resume.title, dictionary.resume.summary, "/resume");
}

export default async function ResumePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const resume = await loadResume();
  const skills = await loadSkills();
  const sections = [
    { title: dictionary.resume.education, items: resume.education, empty: dictionary.resume.emptyEducation },
    { title: dictionary.resume.certifications, items: resume.certifications, empty: dictionary.resume.emptyCertifications },
    { title: dictionary.resume.experience, items: resume.experience, empty: dictionary.resume.emptyExperience },
  ];
  return (
    <>
      <PageIntro title={resume.name} text={resume.location[locale]}>
        <a className="btn btn-primary" href={`/cv?lang=${locale}`}>
          {dictionary.resume.download}
        </a>
        <Link className="btn btn-secondary" href={`/${locale}/projects`}>
          {dictionary.resume.projects}
        </Link>
      </PageIntro>
      <section>
        <h2>{dictionary.resume.summaryTitle}</h2>
        <p className="lede">{dictionary.resume.summary}</p>
        <p>{dictionary.resume.freelance}</p>
      </section>
      <section>
        <h2>{dictionary.resume.bioLabel}</h2>
        <blockquote>{resume.githubBio}</blockquote>
        <p className="quiet">{dictionary.resume.bioNote}</p>
        <p>{dictionary.resume.bioTranslation}</p>
      </section>
      {sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.items.length === 0 ? <p>{section.empty}</p> : null}
          {section.items.map((item) => (
            <article key={`${item.title.en}-${item.organization.en}`} className="card">
              <h3>{item.title[locale]}</h3>
              <p>
                {item.organization[locale]} · {item.period[locale]}
              </p>
              <p>{item.details[locale]}</p>
            </article>
          ))}
        </section>
      ))}
      <section>
        <h2>{dictionary.resume.skills}</h2>
        <p className="quiet">{dictionary.evidence.legend}</p>
        {skills.map((group) => (
          <div key={group.id}>
            <h3>{dictionary.categories[group.id]}</h3>
            <ul className="tech-list">
              {group.items.map((item) => (
                <li key={item.name}>
                  {item.name} · {dictionary.evidence[item.evidence]}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <section>
        <h2>{dictionary.resume.languages}</h2>
        <p>{dictionary.resume.languagesText}</p>
      </section>
    </>
  );
}

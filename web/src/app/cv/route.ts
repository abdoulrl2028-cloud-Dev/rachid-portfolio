import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { loadResume, loadSkills } from "@/lib/api";
import { buildPdf } from "@/lib/pdf";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const requested = url.searchParams.get("lang") || "en";
  const locale = isLocale(requested) ? requested : "en";
  const dictionary = getDictionary(locale);
  const resume = await loadResume();
  const skills = await loadSkills();
  const lines = [
    resume.name,
    resume.location[locale],
    "",
    dictionary.resume.summaryTitle,
    dictionary.resume.summary,
    "",
    dictionary.resume.bioLabel,
    resume.githubBio,
    dictionary.resume.bioTranslation,
    "",
    dictionary.resume.freelance,
    "",
    dictionary.resume.education,
    dictionary.resume.emptyEducation,
    "",
    dictionary.resume.certifications,
    dictionary.resume.emptyCertifications,
    "",
    dictionary.resume.experience,
    resume.experience.length
      ? resume.experience.map((item) => `${item.title[locale]} - ${item.organization[locale]} - ${item.period[locale]}`).join(" | ")
      : dictionary.resume.emptyExperience,
    "",
    dictionary.resume.skills,
    ...skills.flatMap((group) => [
      dictionary.categories[group.id],
      group.items.map((item) => `${item.name} (${dictionary.evidence[item.evidence]})`).join(", "),
    ]),
    "",
    dictionary.resume.languages,
    dictionary.resume.languagesText,
    "",
    "GitHub: https://github.com/abdoulrl2028-cloud-Dev",
    "LinkedIn: https://www.linkedin.com/in/rachid-lengane-8404b33b5/",
  ];
  const pdf = buildPdf(lines);
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="abdoul-rachid-lengane-cv-${locale}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}

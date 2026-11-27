import { notFound } from "next/navigation";

import { PageIntro } from "@/components/case-study";
import { ContactForm } from "@/components/contact-form";
import { SocialLinks } from "@/components/social-links";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return pageMetadata(locale, dictionary.contact.title, dictionary.contact.text, "/contact");
}

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string; intent?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const service = query.intent === "hire" && !query.service ? "consulting" : query.service;
  return (
    <>
      <PageIntro title={dictionary.contact.title} text={dictionary.contact.text}>
        <SocialLinks githubLabel={dictionary.hero.github} linkedinLabel={dictionary.hero.linkedin} />
      </PageIntro>
      <ContactForm dictionary={dictionary} locale={locale} service={service} />
    </>
  );
}

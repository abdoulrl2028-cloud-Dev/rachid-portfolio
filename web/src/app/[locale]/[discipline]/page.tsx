import { notFound } from "next/navigation";

import { DisciplineScreen } from "@/components/discipline-screen";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/lib/metadata";
import { disciplineOrder, type DisciplineId } from "@/lib/site";

export function generateStaticParams() {
  return disciplineOrder.map((discipline) => ({ discipline }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; discipline: string }>;
}) {
  const { locale, discipline } = await params;
  if (!isLocale(locale) || !disciplineOrder.includes(discipline as DisciplineId)) return {};
  const dictionary = getDictionary(locale);
  const id = discipline as DisciplineId;
  return pageMetadata(locale, dictionary.disciplines[id].title, dictionary.disciplines[id].intro, `/${id}`);
}

export default async function DisciplinePage({
  params,
}: {
  params: Promise<{ locale: string; discipline: string }>;
}) {
  const { locale, discipline } = await params;
  if (!disciplineOrder.includes(discipline as DisciplineId)) notFound();
  return <DisciplineScreen locale={locale} discipline={discipline as DisciplineId} />;
}

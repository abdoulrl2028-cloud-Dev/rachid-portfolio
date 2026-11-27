import { notFound } from "next/navigation";

import { AdminProjectForm } from "@/components/admin-project-form";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { adminFetch } from "@/lib/api";
import type { Project } from "@/content/types";

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ error?: string; uploaded?: string; saved?: string }>;
}) {
  const { locale, slug } = await params;
  const query = await searchParams;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const response = await adminFetch(`/api/projects/${slug}`).catch(() => null);
  if (!response?.ok) return <p className="notice error">{dictionary.admin.offline}</p>;
  const project = (await response.json()) as Project;
  return (
    <>
      <h1>{dictionary.admin.edit}</h1>
      {query.saved ? <p className="notice">{dictionary.admin.saved}</p> : null}
      <AdminProjectForm locale={locale} dictionary={dictionary} project={project} uploaded={query.uploaded} error={query.error === "1"} />
    </>
  );
}

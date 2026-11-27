import { notFound } from "next/navigation";

import { AdminProjectForm } from "@/components/admin-project-form";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";

export default async function NewProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string; uploaded?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <h1>{getDictionary(locale).admin.newProject}</h1>
      <AdminProjectForm
        locale={locale}
        dictionary={getDictionary(locale)}
        uploaded={query.uploaded}
        error={query.error === "1"}
      />
    </>
  );
}

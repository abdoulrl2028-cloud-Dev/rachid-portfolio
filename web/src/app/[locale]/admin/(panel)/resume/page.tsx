import { notFound } from "next/navigation";

import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { saveResumeAction } from "@/lib/actions";
import { adminFetch } from "@/lib/api";

export default async function AdminResumePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const response = await adminFetch("/api/resume").catch(() => null);
  if (!response?.ok) return <p className="notice error">{dictionary.admin.offline}</p>;
  const resume = await response.json();
  return (
    <>
      <h1>{dictionary.admin.resume}</h1>
      <p className="quiet">{dictionary.admin.jsonHelp}</p>
      {query.saved ? <p className="notice">{dictionary.admin.saved}</p> : null}
      {query.error ? <p className="notice error">{dictionary.admin.failed}</p> : null}
      <form className="form" action={saveResumeAction}>
        <input type="hidden" name="locale" value={locale} />
        <textarea name="resume" rows={24} defaultValue={JSON.stringify(resume, null, 2)} />
        <button className="btn btn-primary" type="submit">
          {dictionary.admin.save}
        </button>
      </form>
    </>
  );
}

import { notFound } from "next/navigation";

import type { SkillGroup } from "@/content/types";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { saveSkillsAction } from "@/lib/actions";
import { adminFetch } from "@/lib/api";

export default async function AdminSkillsPage({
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
  const response = await adminFetch("/api/skills").catch(() => null);
  if (!response?.ok) return <p className="notice error">{dictionary.admin.offline}</p>;
  const body = (await response.json()) as { groups: SkillGroup[] };
  const text = body.groups
    .map((group) => [group.id, ...group.items.map((item) => `${item.name}|${item.evidence}`)].join("\n"))
    .join("\n\n");
  return (
    <>
      <h1>{dictionary.admin.skills}</h1>
      <p className="quiet">{dictionary.admin.skillsHelp}</p>
      {query.saved ? <p className="notice">{dictionary.admin.saved}</p> : null}
      {query.error ? <p className="notice error">{dictionary.admin.failed}</p> : null}
      <form className="form" action={saveSkillsAction}>
        <input type="hidden" name="locale" value={locale} />
        <textarea name="skills" rows={28} defaultValue={text} />
        <button className="btn btn-primary" type="submit">
          {dictionary.admin.save}
        </button>
      </form>
    </>
  );
}

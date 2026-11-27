import { readdir } from "node:fs/promises";
import path from "node:path";

import { notFound } from "next/navigation";

import { PageIntro } from "@/components/case-study";
import { ModelStage } from "@/components/model-stage";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/lib/metadata";

async function models(): Promise<string[]> {
  try {
    const files = await readdir(path.join(process.cwd(), "public", "models"));
    return files.filter((file) => file.endsWith(".glb") || file.endsWith(".gltf"));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return pageMetadata(locale, dictionary.models.title, dictionary.models.text, "/unity/models");
}

export default async function ModelsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ model?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const files = await models();
  const selected = files.includes(query.model || "") ? query.model : files[0];
  return (
    <>
      <PageIntro title={dictionary.models.title} text={dictionary.models.text} />
      {files.length === 0 || !selected ? (
        <p className="notice">{dictionary.models.empty}</p>
      ) : (
        <>
          <div className="card-actions">
            {files.map((file) => (
              <a key={file} className={file === selected ? "btn btn-primary" : "btn btn-secondary"} href={`/${locale}/unity/models?model=${encodeURIComponent(file)}`}>
                {dictionary.models.open} {file}
              </a>
            ))}
          </div>
          <ModelStage url={`/models/${selected}`} label={dictionary.models.empty} />
        </>
      )}
    </>
  );
}

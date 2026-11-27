import { categories, statuses, type Project } from "@/content/types";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/locales";
import { deleteProjectAction, saveProjectAction, uploadAction } from "@/lib/actions";

function Field({
  label,
  name,
  defaultValue = "",
}: {
  label: string;
  name: string;
  defaultValue?: string;
}) {
  return (
    <label>
      {label}
      <input name={name} defaultValue={defaultValue} />
    </label>
  );
}

export function AdminProjectForm({
  locale,
  dictionary,
  project,
  uploaded,
  error,
}: {
  locale: Locale;
  dictionary: Dictionary;
  project?: Project;
  uploaded?: string;
  error?: boolean;
}) {
  const summary = project?.summary;
  return (
    <div className="admin-layout">
      {error ? <p className="notice error">{dictionary.admin.failed}</p> : null}
      {uploaded ? (
        <p className="notice">
          {dictionary.admin.uploaded}: {uploaded}
        </p>
      ) : null}
      <form className="form" action={uploadAction}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="slug" value={project?.slug || "new"} />
        <label>
          {dictionary.admin.upload}
          <input name="file" type="file" accept="image/png,image/jpeg,image/webp,video/mp4" required />
        </label>
        <p className="quiet">{dictionary.admin.uploadHelp}</p>
        <button className="btn btn-secondary" type="submit">
          {dictionary.admin.upload}
        </button>
      </form>
      <form className="form" action={saveProjectAction}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="original_slug" value={project?.slug || ""} />
        <Field label={dictionary.admin.slug} name="slug" defaultValue={project?.slug} />
        <Field label={dictionary.admin.title} name="title" defaultValue={project?.title} />
        <label>
          {dictionary.admin.category}
          <select name="category" defaultValue={project?.category || "backend"}>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          {dictionary.admin.projectStatus}
          <select name="status" defaultValue={project?.status || "in_development"}>
            {statuses.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          <input name="featured" type="checkbox" defaultChecked={project?.featured} /> {dictionary.admin.featured}
        </label>
        <Field label={dictionary.admin.technologies} name="technologies" defaultValue={project?.technologies.join(", ")} />
        <Field label={dictionary.admin.tags} name="tags" defaultValue={project?.tags.join(", ")} />
        <Field label={dictionary.admin.github} name="github" defaultValue={project?.github || ""} />
        <Field label={dictionary.admin.demo} name="demo" defaultValue={project?.demo || ""} />
        <Field label={dictionary.admin.trailer} name="trailer" defaultValue={project?.trailer || (uploaded?.endsWith(".mp4") ? uploaded : "")} />
        <Field label={dictionary.admin.image} name="image" defaultValue={project?.image || (uploaded && !uploaded.endsWith(".mp4") ? uploaded : "")} />
        {(["en", "pt", "fr"] as const).map((language) => (
          <label key={language}>
            {dictionary.admin.summary} ({language})
            <textarea name={`summary_${language}`} required defaultValue={summary?.[language] || ""} rows={4} />
          </label>
        ))}
        {(
          [
            ["features", dictionary.caseStudy.features, project?.features],
            ["architecture", dictionary.caseStudy.architecture, project?.architecture],
            ["challenges", dictionary.caseStudy.challenges, project?.challenges],
            ["tests", dictionary.caseStudy.tests, project?.tests],
            ["gameplay", dictionary.caseStudy.gameplay, project?.gameplay],
            ["systems", dictionary.caseStudy.systems, project?.systems],
            ["platforms", dictionary.caseStudy.platforms, project?.platforms],
            ["disclaimer", "Disclaimer", project?.disclaimer],
          ] as const
        ).map(([name, label, value]) => (
          <details key={name}>
            <summary>{label}</summary>
            {(["en", "pt", "fr"] as const).map((language) => (
              <label key={language}>
                {language}
                <textarea name={`${name}_${language}`} defaultValue={value?.[language] || ""} rows={3} />
              </label>
            ))}
          </details>
        ))}
        <button className="btn btn-primary" type="submit">
          {dictionary.admin.save}
        </button>
      </form>
      {project ? (
        <form action={deleteProjectAction}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="slug" value={project.slug} />
          <label>
            <input name="confirm" type="checkbox" required /> {dictionary.admin.confirmDelete}
          </label>
          <button className="btn btn-secondary" type="submit">
            {dictionary.admin.delete}
          </button>
        </form>
      ) : null}
    </div>
  );
}

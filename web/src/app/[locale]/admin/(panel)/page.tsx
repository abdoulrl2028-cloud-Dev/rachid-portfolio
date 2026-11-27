import Link from "next/link";

import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { adminFetch } from "@/lib/api";
import { notFound } from "next/navigation";

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const projectResponse = await adminFetch("/api/projects").catch(() => null);
  const messageResponse = await adminFetch("/api/messages").catch(() => null);
  const projects = projectResponse?.ok ? ((await projectResponse.json()) as { slug: string; title: string; status: string }[]) : null;
  const messages = messageResponse?.ok ? ((await messageResponse.json()) as { id: number; read: boolean }[]) : null;
  if (!projects || !messages) return <p className="notice error">{dictionary.admin.offline}</p>;
  return (
    <>
      <h1>{dictionary.admin.dashboard}</h1>
      <div className="counts">
        <article className="card">
          <strong>{projects.length}</strong>
          {dictionary.admin.projects}
        </article>
        <article className="card">
          <strong>{messages.filter((message) => !message.read).length}</strong>
          {dictionary.admin.unread}
        </article>
      </div>
      <table>
        <tbody>
          {projects.map((project) => (
            <tr key={project.slug}>
              <td>
                <Link href={`/${locale}/admin/projects/${project.slug}`}>{project.title}</Link>
              </td>
              <td>{dictionary.status[project.status as keyof typeof dictionary.status]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

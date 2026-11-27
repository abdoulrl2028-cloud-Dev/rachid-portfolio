import Link from "next/link";
import { redirect } from "next/navigation";

import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { logoutAction } from "@/lib/actions";
import { adminEmail } from "@/lib/api";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) redirect("/en/admin/login");
  const email = await adminEmail();
  if (!email) redirect(`/${locale}/admin/login`);
  const dictionary = getDictionary(locale);
  return (
    <section className="admin-layout">
      <div className="card-actions">
        <strong>{email}</strong>
        <Link href={`/${locale}/admin`}>{dictionary.admin.dashboard}</Link>
        <Link href={`/${locale}/admin/projects/new`}>{dictionary.admin.newProject}</Link>
        <Link href={`/${locale}/admin/messages`}>{dictionary.admin.messages}</Link>
        <Link href={`/${locale}/admin/skills`}>{dictionary.admin.skills}</Link>
        <Link href={`/${locale}/admin/resume`}>{dictionary.admin.resume}</Link>
        <form action={logoutAction}>
          <input type="hidden" name="locale" value={locale} />
          <button className="btn btn-secondary" type="submit">
            {dictionary.admin.logout}
          </button>
        </form>
      </div>
      {children}
    </section>
  );
}

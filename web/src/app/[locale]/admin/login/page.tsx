import { redirect } from "next/navigation";

import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { loginAction } from "@/lib/actions";
import { adminEmail } from "@/lib/api";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isLocale(locale)) redirect("/en/admin/login");
  if (await adminEmail()) redirect(`/${locale}/admin`);
  const dictionary = getDictionary(locale);
  return (
    <section className="page-intro">
      <h1>{dictionary.admin.loginTitle}</h1>
      <p className="lede">{dictionary.admin.loginText}</p>
      {query.error === "offline" ? <p className="notice error">{dictionary.admin.offline}</p> : null}
      {query.error === "1" ? <p className="notice error">{dictionary.admin.invalid}</p> : null}
      <form className="form" action={loginAction}>
        <input type="hidden" name="locale" value={locale} />
        <label>
          {dictionary.admin.email}
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label>
          {dictionary.admin.password}
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button className="btn btn-primary" type="submit">
          {dictionary.admin.signIn}
        </button>
      </form>
    </section>
  );
}

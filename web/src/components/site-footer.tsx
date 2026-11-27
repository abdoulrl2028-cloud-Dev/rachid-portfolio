import Link from "next/link";

import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/locales";
import { SocialLinks } from "@/components/social-links";

export function SiteFooter({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  return (
    <footer className="site-footer">
      <div>
        <strong>Abdoul Rachid Lengane</strong>
        <p>{dictionary.footer.note}</p>
      </div>
      <SocialLinks githubLabel={dictionary.hero.github} linkedinLabel={dictionary.hero.linkedin} />
      <Link href={`/${locale}/admin/login`}>{dictionary.nav.admin}</Link>
    </footer>
  );
}

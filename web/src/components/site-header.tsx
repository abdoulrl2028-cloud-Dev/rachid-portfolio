"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/locales";
import { locales } from "@/i18n/locales";
import { switchLocale } from "@/lib/site";

const engineering = ["backend", "frontend", "fullstack", "mobile", "ai", "security", "devops"] as const;
const games = ["unity", "unreal"] as const;

export function SiteHeader({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const theme = useSyncExternalStore(
    (callback) => {
      window.addEventListener("theme-change", callback);
      return () => window.removeEventListener("theme-change", callback);
    },
    () => (document.documentElement.classList.contains("light") ? "light" : "dark"),
    () => "dark" as const,
  );

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(next);
    document.documentElement.style.colorScheme = next;
    window.localStorage.setItem("theme", next);
    window.dispatchEvent(new Event("theme-change"));
  }

  const links = (
    <>
      <Link href={`/${locale}/projects`}>{dictionary.nav.projects}</Link>
      <details>
        <summary>{dictionary.nav.engineering}</summary>
        <div>
          {engineering.map((id) => (
            <Link key={id} href={`/${locale}/${id}`} onClick={() => setOpen(false)}>
              {dictionary.categories[id]}
            </Link>
          ))}
        </div>
      </details>
      <details>
        <summary>{dictionary.nav.games}</summary>
        <div>
          {games.map((id) => (
            <Link key={id} href={`/${locale}/${id}`} onClick={() => setOpen(false)}>
              {dictionary.categories[id]}
            </Link>
          ))}
          <Link href={`/${locale}/unity/models`} onClick={() => setOpen(false)}>
            {dictionary.nav.models}
          </Link>
        </div>
      </details>
      <Link href={`/${locale}/resume`}>{dictionary.nav.resume}</Link>
      <Link href={`/${locale}/contact`}>{dictionary.nav.contact}</Link>
    </>
  );

  return (
    <header className="site-header">
      <Link className="brand" href={`/${locale}`}>
        Rachid
      </Link>
      <nav className="desktop-nav" aria-label="Primary">
        {links}
      </nav>
      <div className="header-tools">
        <div className="locales" aria-label="Language">
          {locales.map((item) => (
            <Link key={item} href={switchLocale(pathname, item)} hrefLang={item} lang={item} aria-current={item === locale ? "page" : undefined}>
              {item.toUpperCase()}
            </Link>
          ))}
        </div>
        <button type="button" className="icon-button" onClick={toggleTheme} aria-label={theme === "light" ? "Dark mode" : "Light mode"}>
          {theme === "light" ? "Dark" : "Light"}
        </button>
        <Link className="btn btn-primary" href={`/${locale}/contact?intent=hire`}>
          {dictionary.nav.hire}
        </Link>
        <button type="button" className="icon-button menu-button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {dictionary.nav.menu}
        </button>
      </div>
      {open ? (
        <nav className="mobile-nav" aria-label="Mobile">
          {links}
        </nav>
      ) : null}
    </header>
  );
}

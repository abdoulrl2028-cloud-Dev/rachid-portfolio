import type { Locale } from "./locales";
import { en, type Dictionary } from "./en";
import { fr } from "./fr";
import { pt } from "./pt";

const dictionaries: Record<Locale, Dictionary> = { en, pt, fr };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

"use client";

import { useActionState } from "react";

import type { Dictionary } from "@/i18n/en";
import { serviceIds } from "@/content/catalog";
import type { Locale } from "@/i18n/locales";
import { submitContact, type ContactState } from "@/lib/actions";

const initial: ContactState = { status: "idle" };

export function ContactForm({
  dictionary,
  locale,
  service,
}: {
  dictionary: Dictionary;
  locale: Locale;
  service?: string;
}) {
  const [state, action, pending] = useActionState(submitContact, initial);
  return (
    <form
      className="form"
      action={action}
      ref={(form) => {
        const field = form?.elements.namedItem("started_at");
        if (field instanceof HTMLInputElement && !field.value) field.value = String(Date.now());
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="started_at" defaultValue="" />
      <label>
        {dictionary.contact.name}
        <input name="name" autoComplete="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        {dictionary.contact.email}
        <input name="email" type="email" autoComplete="email" required maxLength={120} />
      </label>
      <label>
        {dictionary.contact.company} <span>({dictionary.contact.optional})</span>
        <input name="company" autoComplete="organization" maxLength={120} />
      </label>
      <label>
        {dictionary.contact.service}
        <select name="service" defaultValue={service && serviceIds.includes(service as (typeof serviceIds)[number]) ? service : ""} required>
          <option value="">{dictionary.contact.choose}</option>
          {serviceIds.map((id) => (
            <option key={id} value={id}>
              {dictionary.contact.services[id]}
            </option>
          ))}
        </select>
      </label>
      <label>
        {dictionary.contact.budget} <span>({dictionary.contact.optional})</span>
        <input name="budget" maxLength={80} />
      </label>
      <label>
        {dictionary.contact.description}
        <textarea name="description" required minLength={20} maxLength={4000} rows={7} />
      </label>
      <label className="honeypot" aria-hidden="true">
        {dictionary.contact.honeypot}
        <input name="company_website" tabIndex={-1} autoComplete="off" />
      </label>
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? dictionary.contact.sending : dictionary.contact.submit}
      </button>
      {state.status === "success" ? (
        <p className="notice" role="status">
          {state.emailed ? dictionary.contact.successEmailed : dictionary.contact.successStored}
        </p>
      ) : null}
      {state.status === "error" && state.code ? (
        <p className="notice error" role="alert">
          {dictionary.contact.errors[state.code as keyof typeof dictionary.contact.errors] ||
            dictionary.contact.errors.invalid_request}
        </p>
      ) : null}
    </form>
  );
}

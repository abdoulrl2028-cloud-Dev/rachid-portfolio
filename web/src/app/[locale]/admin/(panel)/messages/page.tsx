import { notFound } from "next/navigation";

import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale } from "@/i18n/locales";
import { markMessageAction } from "@/lib/actions";
import { adminFetch } from "@/lib/api";

type Message = {
  id: number;
  read: boolean;
  created_at: string;
  name: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  description: string;
};

export default async function MessagesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const response = await adminFetch("/api/messages").catch(() => null);
  if (!response?.ok) return <p className="notice error">{dictionary.admin.offline}</p>;
  const messages = (await response.json()) as Message[];
  return (
    <>
      <h1>{dictionary.admin.messages}</h1>
      {messages.length === 0 ? <p>{dictionary.admin.emptyMessages}</p> : null}
      {messages.map((message) => (
        <article key={message.id} className="card">
          <h2>{message.name}</h2>
          <p>
            {message.email} · {message.company || "-"} · {message.service} · {message.budget || "-"}
          </p>
          <p>{message.description}</p>
          <p className="quiet">
            {message.created_at} · {message.read ? dictionary.admin.read : dictionary.admin.unread}
          </p>
          {message.read ? null : (
            <form action={markMessageAction}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={message.id} />
              <button className="btn btn-secondary" type="submit">
                {dictionary.admin.markRead}
              </button>
            </form>
          )}
        </article>
      ))}
    </>
  );
}

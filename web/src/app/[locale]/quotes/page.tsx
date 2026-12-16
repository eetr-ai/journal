import { notFound, redirect } from "next/navigation";
import AppShell from "@/features/shell/components/app_shell";
import { chatView } from "@/features/chat/service";
import { journalView } from "@/features/entries/service";
import { imagesView } from "@/features/images/service";
import QuotesOverlay from "@/features/quotes/components/quotes_overlay";
import { auth } from "@/auth";
import { currentProfile } from "@/features/profile/service";
import { vaultGate } from "@/features/vault/gate";
import { dictionary } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";

export interface QuotesOptions {
  params: Promise<{ locale: string }>;
  // Which conversation is open travels in the query, so it survives a reload
  // and can be linked to.
  searchParams: Promise<{ chat?: string; entry?: string }>;
}

// A cover over the journal, like People. Nothing is handed to it: the browser
// reads the whole journal itself, sealed, and opens it under the vault's key.
export default async function Quotes(options: QuotesOptions) {
  const { locale } = await options.params;
  const { chat, entry } = await options.searchParams;

  if (!isLocale(locale)) {
    notFound();
  }

  const profile = await currentProfile();

  if (!profile) {
    redirect(`/${locale}/signin`);
  }

  const gate = await vaultGate();

  if (gate !== "open") {
    redirect(`/${locale}/${gate}`);
  }

  const session = await auth();
  const t = dictionary(locale);

  return (
    <>
      <AppShell
        hasImage={Boolean(session?.user?.image)}
        locale={locale}
        profile={profile}
        t={t}
        {...await chatView(chat)}
        images={await imagesView()}
        journal={await journalView(entry)}
      />
      <QuotesOverlay locale={locale} subject={profile.subject} t={t} />
    </>
  );
}

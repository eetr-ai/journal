import UserMenu from "./user_menu";
import { signOut } from "@/auth";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

export interface AccountMenuOptions {
  t: Dictionary;
  locale: Locale;
  name: string;
  email: string;
  hasImage: boolean;
}

/** The person's own menu, with the way out of their session. */
export default function AccountMenu(options: AccountMenuOptions) {
  return (
    <UserMenu
      email={options.email}
      hasImage={options.hasImage}
      locale={options.locale}
      name={options.name}
      signOutAction={async () => {
        "use server";
        await signOut({ redirectTo: `/${options.locale}/signin` });
      }}
      t={options.t}
    />
  );
}

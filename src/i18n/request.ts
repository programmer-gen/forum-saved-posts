import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

const LOCALES = ["en", "fr"] as const;

export default getRequestConfig(async () => {
  const cookieLocale = (await cookies()).get("locale")?.value;
  const locale = (LOCALES as readonly string[]).includes(cookieLocale ?? "")
    ? (cookieLocale as (typeof LOCALES)[number])
    : "en";
  return { locale, messages: (await import(`../messages/${locale}.json`)).default };
});

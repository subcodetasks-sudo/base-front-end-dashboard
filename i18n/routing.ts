import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  // No locale segment in the URL. The active locale is resolved from the
  // NEXT_LOCALE cookie (set when the user switches language) and the request is
  // rewritten internally to app/[locale]/. See .cursor/i18n.md.
  localePrefix: "never",
  localeDetection: false,
});

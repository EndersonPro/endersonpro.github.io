export const REINS_APP_STORE_URL = "https://apps.apple.com/app/id6808745918";
export const ANDROID_BETA_GROUP_URL = "https://groups.google.com/g/reins-beta-testers";
export const ANDROID_BETA_OPT_IN_URL =
  "https://play.google.com/apps/testing/dev.endersonvizc.reins";

/** Reins now lives on its own site; the guide and landing keep the same section ids. */
export const REINS_SITE_URL = "https://reins.endersonvizc.dev";

export const REINS_LANDING_URL = {
  es: `${REINS_SITE_URL}/es/`,
  en: `${REINS_SITE_URL}/`,
} as const;

export const REINS_GUIDE_URL = {
  es: `${REINS_SITE_URL}/es/guide/`,
  en: `${REINS_SITE_URL}/guide/`,
} as const;

/** Where the closed Android beta is explained (anchor kept from the old in-site guide). */
export const REINS_ANDROID_BETA_URL = {
  es: `${REINS_GUIDE_URL.es}#installation-app`,
  en: `${REINS_GUIDE_URL.en}#installation-app`,
} as const;

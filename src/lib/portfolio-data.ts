import type { ImageMetadata } from "astro";
import clariIcon from "../assets/img/apps/clari.webp";
import infinityIcon from "../assets/img/apps/infinity.webp";
import pearMusicIcon from "../assets/img/apps/pear-music.png";
import reinsIcon from "../assets/img/apps/reins.webp";
import clariAddEn from "../assets/img/clari/en/add-expense.webp";
import clariBalancesEn from "../assets/img/clari/en/balances.webp";
import clariGroupsEn from "../assets/img/clari/en/groups.webp";
import clariSplitEn from "../assets/img/clari/en/split.webp";
import clariAddEs from "../assets/img/clari/es/add-expense.webp";
import clariBalancesEs from "../assets/img/clari/es/balances.webp";
import clariGroupsEs from "../assets/img/clari/es/groups.webp";
import clariSplitEs from "../assets/img/clari/es/split.webp";
import infinityAudioEn from "../assets/img/infinity/en/audio.webp";
import infinityFilesEn from "../assets/img/infinity/en/files.webp";
import infinityQualityEn from "../assets/img/infinity/en/quality.webp";
import infinityTrimEn from "../assets/img/infinity/en/trim.webp";
import infinityAudioEs from "../assets/img/infinity/es/audio.webp";
import infinityFilesEs from "../assets/img/infinity/es/files.webp";
import infinityQualityEs from "../assets/img/infinity/es/quality.webp";
import infinityTrimEs from "../assets/img/infinity/es/trim.webp";
import pearLibraryEn from "../assets/img/pear-music/en/library.webp";
import pearLyricsEn from "../assets/img/pear-music/en/lyrics.webp";
import pearLibraryEs from "../assets/img/pear-music/es/library.webp";
import pearLyricsEs from "../assets/img/pear-music/es/lyrics.webp";
import reinsChatEn from "../assets/img/reins/en/agent-chat.webp";
import reinsHostsEn from "../assets/img/reins/en/hosts.webp";
import reinsInboxEn from "../assets/img/reins/en/inbox.webp";
import reinsUsageEn from "../assets/img/reins/en/usage.webp";
import reinsChatEs from "../assets/img/reins/es/agent-chat.webp";
import reinsHostsEs from "../assets/img/reins/es/hosts.webp";
import reinsInboxEs from "../assets/img/reins/es/inbox.webp";
import reinsUsageEs from "../assets/img/reins/es/usage.webp";
import type { Locale, MessageKey } from "../i18n";
import {
  REINS_ANDROID_BETA_URL,
  REINS_APP_STORE_URL,
  REINS_GUIDE_URL,
  REINS_LANDING_URL,
} from "./reins-links";

export const GITHUB_URL = "https://github.com/EndersonPro";
export const LINKEDIN_URL = "https://www.linkedin.com/in/endersonvizcaino/";

export type Product = {
  name: string;
  icon: ImageMetadata;
  desc: MessageKey;
  status: MessageKey;
  live: boolean;
  stack: Array<string>;
  /** External store URL. */
  href?: string;
  /** Internal route; used instead of `href` when set. */
  to?: string;
  linkLabel?: MessageKey;
  /** The product's own landing page, when it has one (same URL, or one per locale). */
  landing?: string | Record<Locale, string>;
  /** The product site's setup guide, one URL per locale. */
  guide?: Record<Locale, string>;
  /** Where the closed Android beta is explained, one URL per locale. */
  androidBeta?: Record<Locale, string>;
  /** Second store listing, shown next to the primary link. */
  altLink?: { href: string; label: MessageKey };
  shots?: {
    width: number;
    height: number;
    images: Array<{ src: ImageMetadata | Record<Locale, ImageMetadata>; alt: MessageKey }>;
  };
};

/** Resolves a URL that may be shared by both locales or defined per locale. */
export const urlFor = (url: string | Record<Locale, string>, locale: Locale): string =>
  typeof url === "string" ? url : url[locale];

export const products: Array<Product> = [
  {
    name: "Clari",
    icon: clariIcon,
    desc: "product_clari_desc",
    status: "product_clari_status",
    live: true,
    stack: ["Flutter", "Firebase"],
    href: "https://apps.apple.com/app/id6826743525",
    landing: "https://clari.endersonvizc.dev",
    linkLabel: "product_app_store_link",
    shots: {
      width: 640,
      height: 1385,
      images: [
        { src: { en: clariAddEn, es: clariAddEs }, alt: "product_clari_shot_add_alt" },
        { src: { en: clariSplitEn, es: clariSplitEs }, alt: "product_clari_shot_split_alt" },
        { src: { en: clariGroupsEn, es: clariGroupsEs }, alt: "product_clari_shot_groups_alt" },
        {
          src: { en: clariBalancesEn, es: clariBalancesEs },
          alt: "product_clari_shot_balances_alt",
        },
      ],
    },
  },
  {
    name: "Reins",
    icon: reinsIcon,
    desc: "product_reins_desc",
    status: "product_reins_status",
    live: true,
    stack: ["Flutter", "Go"],
    href: REINS_APP_STORE_URL,
    landing: REINS_LANDING_URL,
    guide: REINS_GUIDE_URL,
    androidBeta: REINS_ANDROID_BETA_URL,
    linkLabel: "product_app_store_link",
    shots: {
      width: 640,
      height: 1385,
      images: [
        { src: { en: reinsHostsEn, es: reinsHostsEs }, alt: "product_shot_hosts_alt" },
        { src: { en: reinsChatEn, es: reinsChatEs }, alt: "product_shot_chat_alt" },
        { src: { en: reinsUsageEn, es: reinsUsageEs }, alt: "product_shot_usage_alt" },
        { src: { en: reinsInboxEn, es: reinsInboxEs }, alt: "product_shot_inbox_alt" },
      ],
    },
  },
  {
    name: "Infinity",
    icon: infinityIcon,
    desc: "product_infinity_desc",
    status: "product_infinity_status",
    live: true,
    stack: ["Flutter", "Rust", "Firebase"],
    href: "https://apps.apple.com/app/id6802155816",
    linkLabel: "product_app_store_link",
    altLink: {
      href: "https://play.google.com/store/apps/details?id=dev.endersonvizc.infinity",
      label: "product_google_play_link",
    },
    shots: {
      width: 640,
      height: 1392,
      images: [
        {
          src: { en: infinityAudioEn, es: infinityAudioEs },
          alt: "product_infinity_shot_audio_alt",
        },
        { src: { en: infinityTrimEn, es: infinityTrimEs }, alt: "product_infinity_shot_trim_alt" },
        {
          src: { en: infinityQualityEn, es: infinityQualityEs },
          alt: "product_infinity_shot_quality_alt",
        },
        {
          src: { en: infinityFilesEn, es: infinityFilesEs },
          alt: "product_infinity_shot_files_alt",
        },
      ],
    },
  },
  {
    name: "Pear Music",
    icon: pearMusicIcon,
    desc: "product_pear_desc",
    status: "product_pear_status",
    live: true,
    stack: ["Flutter", "Rust", "Shorebird"],
    href: "https://play.google.com/store/apps/details?id=dev.endersonvizc.pearmusic",
    linkLabel: "product_google_play_link",
    shots: {
      width: 360,
      height: 640,
      images: [
        { src: { en: pearLibraryEn, es: pearLibraryEs }, alt: "product_pear_shot_library_alt" },
        { src: { en: pearLyricsEn, es: pearLyricsEs }, alt: "product_pear_shot_lyrics_alt" },
      ],
    },
  },
];

export type Tool = {
  name: string;
  desc: MessageKey;
  stack: string;
  href: string;
};

export const tools: Array<Tool> = [
  {
    name: "perfscope",
    desc: "tool_perfscope_desc",
    stack: "Dart · pub.dev",
    href: "https://github.com/EndersonPro/perfscope",
  },
  {
    name: "flutree",
    desc: "tool_flutree_desc",
    stack: "Go · MCP",
    href: "https://github.com/EndersonPro/flutree",
  },
  {
    name: "codex-imagegen-cli",
    desc: "tool_imagegen_desc",
    stack: "Python",
    href: GITHUB_URL,
  },
];

export type Station = {
  company: string;
  role: string;
  /** Year the role started (shown in a tabular-figures column). */
  year: string;
  /** One-line proof of what was done there (existing facts, shortened). */
  proof: MessageKey;
  /** The line's current terminus ("Estás aquí"). */
  current?: boolean;
};

/** The career line, oldest first. The DOM keeps this order; mobile reverses it visually. */
export const stations: Array<Station> = [
  {
    company: "Freelance",
    role: "Fullstack Developer",
    year: "2017",
    proof: "line_proof_freelance",
  },
  {
    company: "JQAgencia",
    role: "Fullstack Developer",
    year: "2019",
    proof: "line_proof_jqagencia",
  },
  {
    company: "SuperPesos",
    role: "Backend Developer Jr",
    year: "2019",
    proof: "line_proof_superpesos",
  },
  { company: "Condor Labs", role: "Software Engineer", year: "2020", proof: "line_proof_condor" },
  { company: "Melonn", role: "Cloud Engineer", year: "2021", proof: "line_proof_melonn_cloud" },
  { company: "Melonn", role: "Mobile Dev Lead", year: "2024", proof: "line_proof_melonn_lead" },
  {
    company: "Siigo",
    role: "Flutter Developer Senior",
    year: "2025",
    proof: "line_proof_siigo",
    current: true,
  },
];

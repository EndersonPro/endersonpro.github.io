import { createT, type Locale } from "../../i18n";

export type TocEntry = { id: string; title: string };

/** Guide sections in page order; the ids are the anchors used by the TOC and `DocLink`. */
export const getSections = (locale: Locale): Array<TocEntry> => {
  const t = createT(locale);

  return [
    { id: "components", title: t("reins_toc_piezas") },
    { id: "quick-start", title: t("reins_toc_quick_start") },
    { id: "installation", title: t("reins_toc_instalacion") },
    { id: "connectivity", title: t("reins_toc_conectividad") },
    { id: "pairing", title: t("reins_toc_emparejar") },
    { id: "gateway", title: t("reins_toc_gateway") },
    { id: "daily-use", title: t("reins_toc_uso_diario") },
    { id: "notifications", title: t("reins_toc_notificaciones") },
    { id: "devices", title: t("reins_toc_dispositivos") },
    { id: "extras", title: t("reins_toc_extras") },
    { id: "keep-running", title: t("reins_toc_siempre_arriba") },
    { id: "updating", title: t("reins_toc_actualizar") },
    { id: "troubleshooting", title: t("reins_toc_problemas") },
    { id: "security", title: t("reins_toc_seguridad") },
  ];
};

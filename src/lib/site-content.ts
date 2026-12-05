import type { ContentBlock, SiteContent } from "@/types/site-content";
import { siteConfig } from "@/lib/site-config";

/** Valores originales (los de site-config). "Restaurar" en el panel vuelve a estos. */
export function defaultSiteContent(): SiteContent {
  const { midBanner, giftBanner } = siteConfig;
  return {
    announcements: siteConfig.announcements.map((a) => ({ ...a })),
    slides: siteConfig.slides.map((s) => ({ ...s, cta: { ...s.cta } })),
    midBanner: { enabled: midBanner.enabled, eyebrow: midBanner.eyebrow, title: midBanner.title, text: midBanner.text, cta: { ...midBanner.cta }, icon: midBanner.icon },
    giftBanner: { enabled: giftBanner.enabled, eyebrow: giftBanner.eyebrow, title: giftBanner.title, highlight: giftBanner.highlight, text: giftBanner.text, cta: { ...giftBanner.cta } },
    sectionTitles: Object.fromEntries([...siteConfig.homeSections.map((s) => [s.slug, s.title]), ["combos", siteConfig.combosSection.title]]),
    discover: { title: siteConfig.discover.title, subtitle: siteConfig.discover.subtitle },
    customerNote: { ...siteConfig.customerNote },
  };
}

/** Nombre visible de cada bloque en el panel. */
export const contentBlockLabels: Record<ContentBlock, string> = {
  announcements: "Franja de anuncios",
  slides: "Carrusel principal",
  midBanner: "Banner de promoción",
  giftBanner: "Banner de regalo",
  sectionTitles: "Títulos del inicio",
  discover: "Descubre más",
  customerNote: "Mensaje al cliente",
};

import type { HeroSlide, PromoBanner } from "@/types/content";
import type { GiftBannerData } from "@/components/gift-banner";

/**
 * Contenido del sitio que se edita desde /admin/contenido (banners y títulos).
 * Lo que no se ha editado usa los valores originales de src/lib/site-config.ts.
 */
export type AnnouncementMessage = { full: string; short: string; icon?: "truck" | "cart" };

export type SiteContent = {
  announcements: AnnouncementMessage[];
  slides: HeroSlide[];
  midBanner: PromoBanner & { enabled: boolean };
  giftBanner: GiftBannerData & { enabled: boolean };
  /** Títulos de las tiras del inicio, por slug de sección ("combos" para la tira de combos). */
  sectionTitles: Record<string, string>;
  discover: { title: string; subtitle: string };
  customerNote: { enabled: boolean; text: string };
};

export type ContentBlock = keyof SiteContent;

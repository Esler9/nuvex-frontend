import type { Metadata } from "next";
import { PageTransition } from "@/components/page-transition";
import { getDiscountedProducts, getDiscoverCategories, getFeaturedTiles, getHomeSections, isDemoCatalog } from "@/lib/api";
import { FeaturedGrid } from "@/components/featured-grid";
import { CustomerNote } from "@/components/customer-note";
import { GiftBanner } from "@/components/gift-banner";
import { getLiveComboProducts } from "@/lib/server/combos";
import { getActivePromotions } from "@/lib/server/orders";
import { currentSeason } from "@/lib/seasons";
import { SeasonalOffers } from "@/components/seasonal-offers";
import { DiscoverCategories } from "@/components/discover-categories";
import { siteConfig } from "@/lib/site-config";
import { HeroCarousel } from "@/components/hero-carousel";
import { ProductRail } from "@/components/product-rail";
import { PromoBanner } from "@/components/promo-banner";
import { Fragment } from "react";

const { midBanner, featuredGrid, giftBanner, combosSection } = siteConfig;

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Se vuelve a generar cada hora para que la sección de temporada cambie a tiempo. */
export const revalidate = 3600;

export default async function HomePage() {
  const season = currentSeason();
  const [sections, discover, seasonal, featured, combos] = await Promise.all([
    getHomeSections(),
    getDiscoverCategories(),
    season ? getActivePromotions().then((promos) => getDiscountedProducts(promos)) : Promise.resolve([]),
    featuredGrid.enabled ? getFeaturedTiles(featuredGrid.tiles) : Promise.resolve([]),
    combosSection.enabled ? getLiveComboProducts() : Promise.resolve([]),
  ]);
  return (
    <PageTransition>
      <h1 className="sr-only">{siteConfig.name}: accesorios para celulares en Guatemala</h1>
      <HeroCarousel slides={siteConfig.slides} />
      {season && <SeasonalOffers season={season} products={seasonal} />}

      <section aria-labelledby="categorias" className="container-shell py-10 sm:py-14">
        <h2 id="categorias" className="text-2xl font-black tracking-tight sm:text-3xl">
          Categorías
        </h2>
        {isDemoCatalog && (
          <p className="mt-3 rounded-xl bg-primary-soft px-4 py-3 text-sm text-foreground">
            Productos de ejemplo: conecta WooCommerce para mostrar tu catálogo real.
          </p>
        )}
        <div className="mt-8 space-y-10 sm:space-y-12">
          {sections.map((section) => (
            <Fragment key={section.slug}>
              <ProductRail section={section} />
              {section.slug === featuredGrid.afterSection && <FeaturedGrid items={featured} />}
              {section.slug === combosSection.afterSection && combos.length > 0 && (
                <ProductRail section={{ title: combosSection.title, slug: "combos", cardVariant: combosSection.cardVariant, products: combos, href: "/combos" }} />
              )}
              {midBanner.enabled && section.slug === midBanner.afterSection && <PromoBanner banner={midBanner} />}
              {giftBanner.enabled && section.slug === giftBanner.afterSection && <GiftBanner banner={giftBanner} />}
            </Fragment>
          ))}
        </div>
        <div className="mt-12">
          <DiscoverCategories title={siteConfig.discover.title} subtitle={siteConfig.discover.subtitle} categories={discover} />
        </div>
      </section>
      {siteConfig.customerNote.enabled && <CustomerNote text={siteConfig.customerNote.text} />}
    </PageTransition>
  );
}

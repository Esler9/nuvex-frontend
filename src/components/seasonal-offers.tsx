import { Backpack, BadgePercent, Banknote, Flag, Flower2, Gift, Heart, Sparkles, TreePalm } from "lucide-react";
import type { CardVariant, Product } from "@/types/content";
import type { Season, SeasonIcon, SeasonTone } from "@/lib/seasons";
import { ProductCard } from "@/components/product-card";

const icons: Record<SeasonIcon, typeof Gift> = {
  gift: Gift,
  sparkles: Sparkles,
  banknote: Banknote,
  backpack: Backpack,
  heart: Heart,
  flower: Flower2,
  palm: TreePalm,
  flag: Flag,
  percent: BadgePercent,
};

/** Colores por temporada, todos de la paleta (contraste AA en textos). */
const tones: Record<SeasonTone, { panel: string; eyebrow: string; icon: string; text: string; hint: string }> = {
  red: { panel: "bg-promo-soft", eyebrow: "text-promo", icon: "bg-promo text-white", text: "text-foreground/80", hint: "text-foreground/70" },
  orange: { panel: "bg-accent-soft", eyebrow: "text-accent-text", icon: "bg-accent text-accent-foreground", text: "text-foreground/80", hint: "text-foreground/70" },
  blue: { panel: "bg-primary-soft", eyebrow: "text-primary-strong", icon: "bg-primary-strong text-white", text: "text-foreground/80", hint: "text-foreground/70" },
  dark: { panel: "bg-footer text-white", eyebrow: "text-accent", icon: "bg-accent text-accent-foreground", text: "text-white/80", hint: "text-white/70" },
};

type Props = { season: Season; products: Product[]; cardVariant?: CardVariant };

/** Sección de ofertas de temporada (Navidad, Bono 14…). Solo se muestra con productos con descuento. */
export function SeasonalOffers({ season, products, cardVariant = 1 }: Props) {
  if (!products.length) return null;
  const Icon = icons[season.icon];
  const tone = tones[season.tone];
  const headingId = `temporada-${season.slug}`;

  return (
    <section aria-labelledby={headingId} className="container-shell pt-10 sm:pt-14">
      <div className={`relative overflow-hidden rounded-xl p-5 sm:p-8 ${tone.panel}`}>
        {/* Decoración: un toque de rojo y un círculo suave */}
        <span aria-hidden className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-current opacity-[.04]" />
        <span aria-hidden className="pointer-events-none absolute right-6 top-6 size-2 rounded-full bg-promo" />

        <div className="relative flex items-start gap-4">
          <span aria-hidden className={`grid size-12 shrink-0 place-items-center rounded-full shadow-card sm:size-14 ${tone.icon}`}>
            <Icon className="size-6 sm:size-7" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <p className={`text-xs font-bold uppercase tracking-[.18em] ${tone.eyebrow}`}>{season.eyebrow}</p>
            <h2 id={headingId} className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
              {season.title}
            </h2>
            <p className={`mt-1 text-sm sm:text-base ${tone.text}`}>{season.text}</p>
          </div>
        </div>

        <ul className="rail relative -mx-5 mt-6 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:scroll-px-8 sm:gap-4 sm:px-8">
          {products.map((product) => (
            <li key={product.id} className="w-[42%] shrink-0 snap-start sm:w-[30%] lg:w-[calc((100%-4rem)/5)]">
              <ProductCard product={product} variant={cardVariant} headingLevel={3} />
            </li>
          ))}
        </ul>
        {products.length > 2 && (
          <p aria-hidden className={`relative text-xs ${tone.hint} ${products.length <= 5 ? "lg:hidden" : ""}`}>
            Desliza para ver más →
          </p>
        )}
      </div>
    </section>
  );
}

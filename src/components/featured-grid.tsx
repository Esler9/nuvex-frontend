import Link from "next/link";
import type { FeaturedTile, Product } from "@/types/content";
import { ProductImagePlaceholder, placeholderBg } from "@/components/product-image-placeholder";
import { PromoPrice } from "@/components/promo-price";
import { formatMoney } from "@/lib/format";

type Item = { tile: FeaturedTile; product: Product };

/** "Desde Q…" para productos variables con precios distintos; si no, el precio normal (con promoción). */
function Price({ product }: { product: Product }) {
  const range = product.prices?.price_range;
  if (range && Number(range.min_amount) < Number(range.max_amount)) {
    const minor = product.prices?.currency_minor_unit ?? 2;
    return <p className="text-sm font-semibold sm:text-base">Desde {formatMoney(Number(range.min_amount), minor, product.prices?.currency_code || "GTQ")}</p>;
  }
  return <PromoPrice product={product} variant="compact" />;
}

function Tile({ tile, product, large }: Item & { large: boolean }) {
  const href = `/productos/${encodeURIComponent(product.slug)}`;
  const img = tile.image ?? (product.images?.[0] ? { src: product.images[0].src, alt: "" } : null);
  const outOfStock = product.is_in_stock === false;
  const title = tile.title || product.name;

  const media = (
    <div
      className={`relative grid place-items-center overflow-hidden rounded-xl ${img ? "" : placeholderBg(product.name, product.categories)} ${
        large ? "aspect-[4/3] w-full max-w-md md:aspect-square lg:max-w-lg" : "aspect-square w-full"
      }`}
    >
      {img ? (
        <img src={img.src} alt={img.alt} width={large ? 480 : 240} height={large ? 480 : 240} loading="lazy" decoding="async" className="size-full object-contain transition-transform duration-500 motion-safe:group-hover:scale-105" />
      ) : (
        <ProductImagePlaceholder name={product.name} categories={product.categories} iconClassName={large ? "size-20" : "size-12"} />
      )}
    </div>
  );

  const text = (
    <div className="flex flex-col items-center text-center">
      {tile.eyebrow && <p className="text-[11px] font-bold uppercase tracking-[.18em] text-accent-text sm:text-xs">{tile.eyebrow}</p>}
      <h3 className={`mt-1 font-black tracking-[-.02em] text-foreground ${large ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl lg:text-3xl"}`}>{title}</h3>
      {tile.tagline && <p className={`mt-1 text-muted ${large ? "text-base" : "text-sm"}`}>{tile.tagline}</p>}
      <div className="mt-1">{outOfStock ? <p className="text-sm font-semibold text-muted">Agotado</p> : <Price product={product} />}</div>
      {/* Enlace extendido: todo el recuadro abre el producto con un solo punto de foco. */}
      <Link
        href={href}
        aria-label={`${outOfStock ? "Ver" : "Comprar"} ${product.name}`}
        className={`mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-primary-strong font-semibold text-white transition-colors after:absolute after:inset-0 after:rounded-xl hover:bg-navy focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary ${
          large ? "px-8" : "px-6 text-sm"
        }`}
      >
        {outOfStock ? "Ver producto" : "Comprar"}
      </Link>
    </div>
  );

  return large ? (
    <article className="group relative flex flex-col items-center gap-6 rounded-xl bg-card p-6 shadow-card transition-shadow hover:shadow-card-hover sm:p-10 md:row-span-2 md:justify-between">
      {text}
      {media}
    </article>
  ) : (
    // Pequeños: imagen a la izquierda y texto a la derecha, también en celular (más compacto).
    <article className="group relative grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-4 rounded-xl bg-card p-4 shadow-card transition-shadow hover:shadow-card-hover sm:gap-6 sm:p-6">
      {media}
      {text}
    </article>
  );
}

/** Cuadrícula publicitaria: 1 recuadro grande y 2 apilados. En celular se apilan los tres. */
export function FeaturedGrid({ items }: { items: Item[] }) {
  if (!items.length) return null;
  return (
    <section aria-label="Productos destacados" className={`grid gap-3 sm:gap-4 ${items.length > 1 ? "md:grid-cols-2" : ""}`}>
      {items.map((item, i) => (
        <Tile key={item.product.id} {...item} large={i === 0} />
      ))}
    </section>
  );
}

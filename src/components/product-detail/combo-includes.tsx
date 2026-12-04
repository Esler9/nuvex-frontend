import Link from "next/link";
import type { Product } from "@/types/content";
import { ProductImagePlaceholder, placeholderBg } from "@/components/product-image-placeholder";
import { formatMoney } from "@/lib/format";

/** Página del combo: productos incluidos, con su precio normal y existencia, y cuánto se ahorra. */
export function ComboIncludes({ product }: { product: Product }) {
  const items = product.combo?.items ?? [];
  if (!items.length || !product.prices) return null;
  const minor = product.prices.currency_minor_unit;
  const currency = product.prices.currency_code || "GTQ";
  const fmt = (cents: number) => formatMoney(cents, minor, currency);
  const regular = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const savings = Math.max(regular - Number(product.prices.price), 0);

  return (
    <section aria-labelledby="combo-incluye">
      <h2 id="combo-incluye" className="mb-3 text-xl font-bold">
        Este combo incluye
      </h2>
      {product.description && <p className="mb-3 text-muted">{product.description}</p>}
      <ul className="divide-y divide-border rounded-xl border border-border bg-card">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 p-3 sm:p-4">
            <div className={`grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg ${item.image ? "bg-surface" : placeholderBg(item.name, item.categories)}`}>
              {item.image ? (
                <img src={item.image} alt="" width={64} height={64} loading="lazy" className="size-full object-contain p-1" />
              ) : (
                <ProductImagePlaceholder name={item.name} categories={item.categories} iconClassName="size-7" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/productos/${encodeURIComponent(item.slug)}`} className="line-clamp-2 text-sm font-semibold hover:text-primary-strong hover:underline">
                {item.name}
              </Link>
              <p className="text-sm text-muted">
                {item.quantity} × {fmt(item.unitPrice)}
              </p>
              {!item.inStock && <p className="text-xs font-semibold text-muted">Agotado</p>}
            </div>
            <p className="shrink-0 text-sm font-semibold">{fmt(item.unitPrice * item.quantity)}</p>
          </li>
        ))}
      </ul>
      {savings > 0 && (
        <p className="mt-3 text-sm">
          Por separado: <s className="text-muted">{fmt(regular)}</s> · <strong className="text-success">Ahorras {fmt(savings)}</strong> con el combo.
        </p>
      )}
    </section>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import type { CartLine, Product } from "@/types/content";
import { ProductImagePlaceholder, placeholderBg } from "@/components/product-image-placeholder";
import { PromoPrice } from "@/components/promo-price";
import { useStore } from "@/components/store/store-provider";
import { stockInfo } from "@/lib/product-meta";

const MAX = 4;
type Response = { items: { product: Product }[]; next: { phase: "cat" | "all"; page: number } | null };

/** Productos sugeridos dentro del carrito: misma categoría del primer artículo, luego el resto. */
export function CartSuggestions({ lines, onNavigate }: { lines: CartLine[]; onNavigate: () => void }) {
  const { addItem, notify } = useStore();
  const [items, setItems] = useState<Product[] | null>(null);
  const [failed, setFailed] = useState(false);

  const first = lines[0];
  const category = first?.categories?.[0] ?? "";
  const excludeId = first ? (first.productId ?? first.id) : 0;
  // Ids en el carrito (variación y producto padre) para no sugerir lo que ya lleva.
  const inCartKey = lines.flatMap((l) => [l.id, l.productId ?? l.id]).sort().join(",");

  useEffect(() => {
    if (!excludeId) return;
    const inCart = new Set(inCartKey.split(",").map(Number));
    const controller = new AbortController();
    async function fetchPage(phase: "cat" | "all", page: number) {
      const qs = new URLSearchParams({ exclude: String(excludeId), phase, page: String(page) });
      if (category) qs.set("category", category);
      const res = await fetch(`/api/suggested?${qs}`, { signal: controller.signal });
      if (!res.ok) throw new Error("suggested");
      return (await res.json()) as Response;
    }
    (async () => {
      try {
        const found: Product[] = [];
        let cursor: Response["next"] = { phase: category ? "cat" : "all", page: 1 };
        // Como mucho dos páginas para llenar la lista sin hacer muchas peticiones.
        for (let i = 0; i < 2 && cursor && found.length < MAX; i++) {
          const data = await fetchPage(cursor.phase, cursor.page);
          for (const { product } of data.items) {
            if (!inCart.has(product.id) && !found.some((p) => p.id === product.id)) found.push(product);
          }
          cursor = data.next;
        }
        setItems(found.slice(0, MAX));
        setFailed(false);
      } catch (error) {
        if ((error as Error).name !== "AbortError") setFailed(true);
      }
    })();
    return () => controller.abort();
  }, [category, excludeId, inCartKey]);

  if (failed || (items && items.length === 0)) return null;

  return (
    <section aria-labelledby="carrito-sugeridos" className="mt-8 border-t border-border pt-6">
      <h3 id="carrito-sugeridos" className="text-base font-bold">
        También te puede interesar
      </h3>
      {!items ? (
        <ul aria-hidden className="mt-4 space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <li key={i} className="flex gap-3">
              <span className="size-16 shrink-0 animate-pulse rounded-xl bg-surface" />
              <span className="flex flex-1 flex-col gap-2 py-1">
                <span className="h-3 w-3/4 animate-pulse rounded bg-surface" />
                <span className="h-3 w-1/3 animate-pulse rounded bg-surface" />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {items.map((p) => {
            const img = p.images?.[0];
            const stock = stockInfo(p);
            return (
              <li key={p.id} className="flex items-center gap-3 py-3">
                <div className={`grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl ${img ? "bg-surface" : placeholderBg(p.name, p.categories)}`}>
                  {img ? (
                    <img src={img.thumbnail || img.src} alt="" width={64} height={64} loading="lazy" className="size-full object-contain p-1" />
                  ) : (
                    <ProductImagePlaceholder name={p.name} categories={p.categories} iconClassName="size-6" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/productos/${encodeURIComponent(p.slug)}`} onClick={onNavigate} className="line-clamp-2 text-sm font-semibold hover:text-primary-strong">
                    {p.name}
                  </Link>
                  <PromoPrice product={p} variant="compact" />
                  <p className={`text-xs ${stock.inStock ? "text-success" : "text-muted"}`}>{stock.inStock ? "Disponible" : "Agotado"}</p>
                </div>
                {stock.inStock && p.is_purchasable !== false && (
                  <button
                    type="button"
                    onClick={() => addItem(p) && notify(`${p.name} agregado al carrito`)}
                    aria-label={`Agregar ${p.name} al carrito`}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-accent px-3 text-sm font-semibold text-accent-text transition-colors hover:bg-accent-soft"
                  >
                    <Plus aria-hidden className="size-4" /> Agregar
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

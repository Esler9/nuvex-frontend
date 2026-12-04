import { Plus } from "lucide-react";
import type { ComboProductItem } from "@/types/content";
import { ProductImagePlaceholder, placeholderBg } from "@/components/product-image-placeholder";

/**
 * Imagen temporal de un combo sin foto: miniatura de cada producto incluido (su foto o su color
 * temporal), una al lado de la otra con un "+" gris entre ellas.
 */
export function ComboThumbs({ items, size = "md" }: { items: ComboProductItem[]; size?: "md" | "lg" }) {
  const shown = items.slice(0, 3);
  const box = size === "lg" ? "size-24 sm:size-32" : shown.length > 2 ? "size-10 sm:size-12" : "size-12 sm:size-14";
  return (
    <div className="flex items-center justify-center gap-1 px-2">
      {shown.map((item, i) => (
        <div key={`${item.id}-${i}`} className="flex items-center gap-1">
          {i > 0 && <Plus aria-hidden className={`${size === "lg" ? "size-5" : "size-3.5"} shrink-0 text-strike`} strokeWidth={2.5} />}
          <div className={`grid ${box} shrink-0 place-items-center overflow-hidden rounded-lg ${item.image ? "bg-card" : placeholderBg(item.name, item.categories)}`}>
            {item.image ? (
              <img src={item.image} alt="" width={64} height={64} loading="lazy" decoding="async" className="size-full object-contain p-1" />
            ) : (
              <ProductImagePlaceholder name={item.name} categories={item.categories} iconClassName={size === "lg" ? "size-10" : "size-5"} />
            )}
          </div>
        </div>
      ))}
      {items.length > 3 && <span className="text-xs font-semibold text-muted">+{items.length - 3}</span>}
    </div>
  );
}

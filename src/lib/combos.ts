import type { Combo } from "@/types/combos";
import type { Product } from "@/types/content";

/**
 * Los combos usan ids numéricos desde aquí para convivir con los productos en el carrito y los
 * pedidos sin chocar con los ids de WooCommerce. Las promociones nunca se aplican a un combo:
 * ya tiene su propio precio especial.
 */
export const COMBO_ID_BASE = 900_000_000;
export const isComboId = (id: number) => id >= COMBO_ID_BASE;

export function isComboLive(c: Pick<Combo, "active" | "startsAt" | "endsAt">, now = Date.now()) {
  if (!c.active) return false;
  if (c.startsAt && Date.parse(c.startsAt) > now) return false;
  if (c.endsAt && Date.parse(c.endsAt) < now) return false;
  return true;
}

/** "Combo Protección iPhone" → "combo-proteccion-iphone". */
export function comboSlug(name: string) {
  const base = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return base.startsWith("combo-") || base === "combo" ? base : `combo-${base}`;
}

/** Productos incluidos como texto, para el carrito y los pedidos: "1× Cargador 20W". */
export function comboIncludes(product: Product) {
  return product.combo?.items.map((i) => `${i.quantity}× ${i.name}`) ?? [];
}

/**
 * Convierte un combo en un producto para reutilizar tarjetas, página de detalle y carrito.
 * Devuelve null si falta algún producto incluido. Agotado si cualquiera de ellos está agotado.
 */
export function comboToProduct(combo: Combo, products: Array<Product | null>): Product | null {
  const parts = combo.items.map((item, i) => ({ item, product: products[i] }));
  if (parts.some((p) => !p.product?.prices)) return null;
  const regular = parts.reduce((sum, { item, product }) => sum + Number(product!.prices!.price) * item.quantity, 0);
  const first = parts[0]?.product;
  const price = String(combo.price);
  return {
    id: combo.numericId,
    name: combo.name,
    slug: combo.slug,
    permalink: "",
    type: "combo",
    description: combo.description,
    short_description: combo.description,
    prices: { price, regular_price: String(Math.max(regular, combo.price)), sale_price: price, currency_code: first?.prices?.currency_code || "GTQ", currency_minor_unit: first?.prices?.currency_minor_unit ?? 2 },
    on_sale: regular > combo.price,
    images: combo.image ? [{ id: combo.numericId, src: combo.image, alt: combo.name }] : [],
    categories: first?.categories?.slice(0, 1),
    is_in_stock: parts.every(({ product }) => product!.is_in_stock !== false),
    is_purchasable: true,
    combo: {
      items: parts.map(({ item, product }) => ({
        id: product!.id,
        name: product!.name,
        slug: product!.slug,
        quantity: item.quantity,
        image: product!.images?.[0]?.thumbnail || product!.images?.[0]?.src,
        categories: product!.categories,
        unitPrice: Number(product!.prices!.price),
        inStock: product!.is_in_stock !== false,
      })),
    },
  };
}

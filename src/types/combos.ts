/**
 * Combo administrado desde /admin/combos: varios productos del inventario a un precio especial.
 * Precio en centavos. Las existencias y el precio normal salen de cada producto incluido.
 */
export type ComboItem = { productId: number; quantity: number };

export type Combo = {
  id: string;
  /** Id numérico para el carrito y los pedidos (ver COMBO_ID_BASE). */
  numericId: number;
  /** Siempre empieza con "combo-" para no chocar con los productos en /productos/[slug]. */
  slug: string;
  name: string;
  description?: string;
  items: ComboItem[];
  price: number;
  /** Foto del combo: ruta en /public o URL. Sin foto se muestran las miniaturas de los productos. */
  image?: string;
  /** ISO; opcionales. */
  startsAt?: string;
  endsAt?: string;
  active: boolean;
  createdAt: string;
};

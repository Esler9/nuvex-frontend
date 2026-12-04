import "server-only";
import { randomBytes } from "node:crypto";
import type { Combo } from "@/types/combos";
import type { Product } from "@/types/content";
import { getProductById } from "@/lib/api";
import { COMBO_ID_BASE, comboToProduct, isComboLive } from "@/lib/combos";
import { mutate, read } from "@/lib/server/db";

/* ---------- Tienda ---------- */

/** Combo con sus productos actuales (precio normal y existencias reales). null si falta alguno. */
async function resolve(combo: Combo): Promise<Product | null> {
  const products = await Promise.all(combo.items.map((i) => getProductById(i.productId)));
  return comboToProduct(combo, products);
}

/** Combos activos y vigentes, listos para mostrarse como tarjetas. */
export async function getLiveComboProducts(): Promise<Product[]> {
  const combos = await read((d) => d.combos.filter((c) => isComboLive(c)));
  const products = await Promise.all(combos.map(resolve));
  return products.filter((p): p is Product => p !== null);
}

export async function getComboProductBySlug(slug: string): Promise<Product | null> {
  const combo = await read((d) => d.combos.find((c) => c.slug === slug && isComboLive(c)) ?? null);
  return combo ? resolve(combo) : null;
}

/** Para verificar un pedido: combo vigente por su id numérico, con precio y existencias actuales. */
export async function getComboProductById(numericId: number): Promise<Product | null> {
  const combo = await read((d) => d.combos.find((c) => c.numericId === numericId && isComboLive(c)) ?? null);
  return combo ? resolve(combo) : null;
}

/** Productos y cantidades que mueve cada línea (un combo se expande en sus productos). */
export async function stockMovements(lines: Array<{ productId: number; quantity: number; name: string }>) {
  const combos = await read((d) => d.combos);
  return lines.flatMap((line) => {
    const combo = combos.find((c) => c.numericId === line.productId);
    return combo ? combo.items.map((i) => ({ productId: i.productId, quantity: i.quantity * line.quantity, name: `${line.name} (incluido)` })) : [line];
  });
}

/* ---------- Panel ---------- */

export const listCombos = () => read((d) => d.combos);
export const getCombo = (id: string) => read((d) => d.combos.find((c) => c.id === id) ?? null);

/** Guarda el combo. Devuelve error si el nombre genera un enlace que ya usa otro combo. */
export function saveCombo(input: Omit<Combo, "id" | "numericId" | "createdAt"> & { id?: string }) {
  return mutate((d) => {
    const existing = input.id ? d.combos.find((c) => c.id === input.id) : undefined;
    if (d.combos.some((c) => c.slug === input.slug && c.id !== existing?.id)) return { ok: false as const, error: "Ya existe un combo con ese nombre." };
    const nextNumeric = Math.max(COMBO_ID_BASE, ...d.combos.map((c) => c.numericId)) + 1;
    const combo: Combo = {
      ...input,
      id: existing?.id ?? `combo-${randomBytes(4).toString("hex")}`,
      numericId: existing?.numericId ?? nextNumeric,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    d.combos = existing ? d.combos.map((c) => (c.id === combo.id ? combo : c)) : [combo, ...d.combos];
    return { ok: true as const, combo };
  });
}

export const toggleCombo = (id: string) =>
  mutate((d) => {
    const c = d.combos.find((x) => x.id === id);
    if (c) c.active = !c.active;
  });

export const deleteCombo = (id: string) =>
  mutate((d) => {
    d.combos = d.combos.filter((c) => c.id !== id);
  });

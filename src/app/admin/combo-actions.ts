"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/types/admin";
import type { ComboItem } from "@/types/combos";
import { requireAdmin } from "@/lib/admin/session";
import { text } from "@/lib/admin/validation";
import { getProductById, getProducts } from "@/lib/api";
import { comboSlug } from "@/lib/combos";
import { deleteCombo, saveCombo, toggleCombo } from "@/lib/server/combos";

export type InventoryItem = { id: number; name: string; price: number; inStock: boolean; image?: string; category?: string };

/** Productos que se pueden incluir en un combo (con precio; sin productos con variaciones). */
export async function comboInventory(): Promise<InventoryItem[]> {
  await requireAdmin();
  const all = [];
  for (let page = 1; page <= 4; page++) {
    const batch = await getProducts({ perPage: 50, page });
    all.push(...batch);
    if (batch.length < 50) break;
  }
  return all
    .filter((p) => p.prices && p.type !== "variable")
    .map((p) => ({ id: p.id, name: p.name, price: Number(p.prices!.price), inStock: p.is_in_stock !== false, image: p.images?.[0]?.thumbnail || p.images?.[0]?.src, category: p.categories?.[0]?.name }));
}

/** Quetzales escritos ("250.00", "Q 1,250") → centavos. null si no es válido. */
function cents(value: string) {
  const clean = value.replace(/[Qq\s,]/g, "");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

/** "2026-12-01" → inicio o fin de ese día en hora de Guatemala. */
function dayIso(value: string, end: boolean) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  return `${value}T${end ? "23:59:59" : "00:00:00"}-06:00`;
}

export async function saveComboAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const fieldErrors: Record<string, string> = {};

  const name = text(form, "name", 80);
  if (name.length < 3) fieldErrors.name = "Escribe el nombre del combo (lo verán los clientes).";
  const description = text(form, "description", 300) || undefined;

  // Cada producto llega como "id:cantidad".
  const items: ComboItem[] = [];
  for (const raw of form.getAll("items").slice(0, 10)) {
    const [id, qty] = String(raw).split(":").map(Number);
    if (Number.isInteger(id) && id > 0 && Number.isInteger(qty) && qty >= 1 && qty <= 10 && !items.some((i) => i.productId === id)) items.push({ productId: id, quantity: qty });
  }
  const products = await Promise.all(items.map((i) => getProductById(i.productId)));
  if (products.some((p) => !p?.prices || p.type === "variable")) fieldErrors.items = "Uno de los productos ya no existe o tiene variaciones. Quítalo y elige otro.";
  else if (items.reduce((n, i) => n + i.quantity, 0) < 2) fieldErrors.items = "Un combo necesita al menos 2 productos.";
  const regular = products.reduce((sum, p, i) => sum + (p?.prices ? Number(p.prices.price) * items[i].quantity : 0), 0);

  const price = cents(text(form, "price", 20));
  if (price === null || price <= 0) fieldErrors.price = "Escribe el precio del combo, p. ej. 399.00";
  else if (!fieldErrors.items && price > regular) fieldErrors.price = "El precio del combo no puede ser mayor que la suma de sus productos.";

  const image = text(form, "image", 500);
  if (image && !/^(\/[\w\-./]+|https:\/\/\S+)$/.test(image)) fieldErrors.image = "Usa una ruta que empiece con / (carpeta public) o una dirección https://";

  const startsAt = dayIso(text(form, "startsAt", 10), false);
  const endsAt = dayIso(text(form, "endsAt", 10), true);
  if (startsAt && endsAt && startsAt > endsAt) fieldErrors.endsAt = "La fecha de fin debe ser posterior a la de inicio.";
  if (Object.keys(fieldErrors).length) return { error: "Revisa los campos marcados.", fieldErrors };

  const result = await saveCombo({
    id: text(form, "id", 40) || undefined,
    slug: comboSlug(name),
    name,
    description,
    items,
    price: price as number,
    image: image || undefined,
    startsAt,
    endsAt,
    active: form.get("active") === "on",
  });
  if (!result.ok) return { error: result.error, fieldErrors: { name: result.error } };
  revalidatePath("/", "layout");
  redirect("/admin/combos?guardado=1");
}

export async function toggleComboAction(form: FormData) {
  await requireAdmin();
  await toggleCombo(text(form, "id", 40));
  revalidatePath("/", "layout");
  redirect("/admin/combos");
}

export async function deleteComboAction(form: FormData) {
  await requireAdmin();
  await deleteCombo(text(form, "id", 40));
  revalidatePath("/", "layout");
  redirect("/admin/combos?eliminado=1");
}

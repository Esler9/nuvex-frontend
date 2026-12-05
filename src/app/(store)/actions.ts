"use server";

import { redirect } from "next/navigation";
import type { Order } from "@/types/account";
import { getProductById, getProductOptions, isDemoCatalog } from "@/lib/api";
import { EMAIL_FORMAT } from "@/lib/checkout";
import { claimOrdersForAccount, cleanOrderInput, lookupOrder, placeWebOrder, type WebOrderExtras } from "@/lib/server/orders";
import { allow, clientIp } from "@/lib/server/throttle";
import { comboIncludes, isComboId } from "@/lib/combos";
import { getComboProductById } from "@/lib/server/combos";
import type { OrderInput } from "@/lib/server/orders";

/**
 * Nada del precio se confía al navegador: cada línea se busca en el catálogo (producto, variación
 * o combo vigente) y se cobra con su precio y nombre reales. Si algo ya no existe, se agotó o no
 * se puede comprar, el pedido no se crea.
 */
async function verifyLines(lines: OrderInput["lines"]): Promise<string | null> {
  for (const line of lines) {
    if (isComboId(line.productId)) {
      const combo = await getComboProductById(line.productId);
      if (!combo?.prices) return `El combo "${line.name}" ya no está disponible. Quítalo del carrito para continuar.`;
      if (combo.is_in_stock === false) return `El combo "${combo.name}" está agotado. Quítalo del carrito para continuar.`;
      line.unitPrice = Number(combo.prices.price);
      line.name = combo.name;
      line.slug = combo.slug;
      line.image = combo.images?.[0]?.src;
      line.includes = comboIncludes(combo);
      line.parentId = undefined;
      line.categories = undefined;
      continue;
    }

    // Producto simple, o variación (color, capacidad) de un producto padre.
    let product = await getProductById(line.productId);
    let parent = product;
    if (!product?.prices && line.parentId) {
      parent = await getProductById(line.parentId);
      const option = parent ? (await getProductOptions(parent))?.items.find((o) => o.id === line.productId) : undefined;
      product = option ? { ...option.product, name: parent!.name, slug: parent!.slug, categories: parent!.categories } : null;
    }
    // Con WooCommerce la variación llega directa, sin las categorías del padre (necesarias para promociones).
    if (product?.prices && line.parentId && parent === product && line.parentId !== product.id) parent = (await getProductById(line.parentId)) ?? product;
    if (!product?.prices) return `"${line.name}" ya no está disponible. Quítalo del carrito para continuar.`;
    if (product.is_in_stock === false || product.is_purchasable === false) return `"${product.name}" está agotado. Quítalo del carrito para continuar.`;
    line.unitPrice = Number(product.prices.price);
    line.name = product.name;
    line.slug = product.slug;
    line.image = product.images?.[0]?.src ?? parent?.images?.[0]?.src;
    line.categories = (parent ?? product).categories?.map((c) => c.slug);
    line.includes = undefined;
  }
  return null;
}

export type PlaceOrderResult = { ok: true; order: Order } | { ok: false; error: string };

/**
 * Guarda el pedido del sitio en el sistema de la tienda, con o sin cuenta.
 * Solo en modo demostración: con WooCommerce el pedido se creará con la Store API.
 */
export async function placeOrderAction(raw: unknown, extras: WebOrderExtras): Promise<PlaceOrderResult> {
  if (!isDemoCatalog) return { ok: false, error: "Los pedidos en línea se habilitarán pronto." };
  if (!allow(`order:${await clientIp()}`, 10, 15 * 60_000)) return { ok: false, error: "Demasiados pedidos seguidos. Espera unos minutos e intenta de nuevo." };
  const clean = cleanOrderInput(raw);
  if (!clean.ok) return clean;
  const lineError = await verifyLines(clean.data.lines);
  if (lineError) return { ok: false, error: lineError };
  const accountEmail = typeof extras?.accountEmail === "string" && EMAIL_FORMAT.test(extras.accountEmail) ? extras.accountEmail : undefined;
  const coupon = extras?.coupon && typeof extras.coupon.code === "string" && Number.isFinite(extras.coupon.value) ? extras.coupon : undefined;
  try {
    return await placeWebOrder(clean.data, { accountEmail, coupon });
  } catch {
    console.error("No se pudo guardar el pedido");
    return { ok: false, error: "No pudimos guardar tu pedido. Intenta de nuevo." };
  }
}

export type LookupState = { error?: string } | undefined;

/** "Consultar mi pedido": número de compra + correo → detalle del pedido. */
export async function lookupOrderAction(_: LookupState, form: FormData): Promise<LookupState> {
  const id = String(form.get("id") ?? "").trim().replace(/^#/, "").slice(0, 20);
  const email = String(form.get("email") ?? "").trim().slice(0, 120);
  if (!id || !EMAIL_FORMAT.test(email)) return { error: "Escribe tu número de compra y un correo válido." };
  if (!allow(`lookup:${await clientIp()}`, 10, 15 * 60_000)) return { error: "Demasiados intentos. Espera 15 minutos e intenta de nuevo." };
  const token = await lookupOrder(id, email);
  if (!token) return { error: "No encontramos una compra con ese número y correo. Revisa los datos." };
  redirect(`/pedido/${encodeURIComponent(id)}?t=${token}`);
}

/**
 * Compras hechas con el correo de la cuenta (invitado, manuales). Solo en demostración, donde
 * la cuenta vive en el dispositivo; con WooCommerce se leerán con la sesión real del cliente.
 */
export async function accountOrdersAction(email: string): Promise<Order[]> {
  if (!isDemoCatalog || typeof email !== "string" || !EMAIL_FORMAT.test(email)) return [];
  if (!allow(`sync:${await clientIp()}`, 30, 15 * 60_000)) return [];
  try {
    return await claimOrdersForAccount(email);
  } catch {
    return [];
  }
}

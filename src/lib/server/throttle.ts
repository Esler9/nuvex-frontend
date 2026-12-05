import "server-only";
import { headers } from "next/headers";

/** Límite simple en memoria por clave (por proceso). Frena abusos de formularios públicos. */
const hits = new Map<string, { count: number; resetAt: number }>();

export function allow(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
    return true;
  }
  entry.count += 1;
  return entry.count <= max;
}

/**
 * IP del cliente para los límites de intentos. El primer valor de X-Forwarded-For lo escribe el
 * propio cliente (se puede falsificar para saltarse el límite); el último lo agrega el proxy del
 * servidor. Se prefiere X-Real-IP, que pone el proxy.
 */
export async function clientIp() {
  const h = await headers();
  const real = h.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 64);
  const forwarded = (h.get("x-forwarded-for") || "").split(",").map((v) => v.trim()).filter(Boolean);
  return (forwarded.at(-1) || "local").slice(0, 64);
}

import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { createHmac, timingSafeEqual } from "node:crypto";
import { allow } from "@/lib/server/throttle";

/**
 * POST /api/revalidate — aviso del plugin "Nuvex Headless" de WordPress cuando cambia un producto,
 * una categoría o una página. Solo acepta mensajes firmados con NUVEX_REVALIDATE_SECRET:
 *   cabecera X-Nuvex-Signature: sha256=<hex de HMAC-SHA256(cuerpo, secreto)>
 *   cuerpo: {"event":"product.updated","slug":"...","timestamp":1733270400}
 * Rechaza mensajes de más de 5 minutos (evita que se reenvíen después).
 */

const MAX_AGE_S = 300;
const MAX_BODY = 4096;

function validSignature(body: string, header: string | null, secret: string) {
  const match = /^sha256=([0-9a-f]{64})$/.exec(header ?? "");
  if (!match) return false;
  const expected = createHmac("sha256", secret).update(body).digest();
  const given = Buffer.from(match[1], "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function POST(request: NextRequest) {
  const secret = process.env.NUVEX_REVALIDATE_SECRET;
  if (!secret || secret.length < 32) return NextResponse.json({ error: "No configurado" }, { status: 503 });
  if (!allow("revalidate", 120, 60_000)) return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });

  const body = await request.text();
  if (body.length > MAX_BODY) return NextResponse.json({ error: "Solicitud demasiado grande" }, { status: 413 });
  if (!validSignature(body, request.headers.get("x-nuvex-signature"), secret)) return NextResponse.json({ error: "Firma inválida" }, { status: 401 });

  let data: { event?: unknown; slug?: unknown; timestamp?: unknown };
  try {
    data = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const timestamp = Number(data.timestamp);
  if (!Number.isFinite(timestamp) || Math.abs(Date.now() / 1000 - timestamp) > MAX_AGE_S) return NextResponse.json({ error: "Mensaje vencido" }, { status: 401 });

  const event = typeof data.event === "string" ? data.event.slice(0, 40) : "";
  const slug = typeof data.slug === "string" && /^[a-z0-9-]{1,200}$/.test(data.slug) ? data.slug : "";

  // Catálogo de WooCommerce al momento (sin servir datos viejos: precios y existencias importan).
  revalidateTag("woo", { expire: 0 });
  revalidatePath("/", "layout");
  if (slug && event.startsWith("product")) revalidatePath(`/productos/${slug}`);
  if (slug && event.startsWith("page")) revalidatePath(`/${slug}`);
  if (slug && event.startsWith("post")) revalidatePath(`/blog/${slug}`);

  return NextResponse.json({ ok: true, event: event || "ping" });
}

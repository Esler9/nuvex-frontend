"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/types/admin";
import type { HeroSlide } from "@/types/content";
import type { AnnouncementMessage, ContentBlock, SiteContent } from "@/types/site-content";
import { requireAdmin } from "@/lib/admin/session";
import { contentBlockLabels, defaultSiteContent } from "@/lib/site-content";
import { resetContentBlock, saveContentBlock } from "@/lib/server/site-content";

const BLOCKS = Object.keys(contentBlockLabels) as ContentBlock[];

type Errors = Record<string, string>;
type Raw = Record<string, unknown>;

/** Lector de campos que acumula errores con la ruta del campo ("slides.0.title"). */
function reader(errors: Errors) {
  const str = (obj: Raw, key: string, path: string, opts: { max: number; required?: boolean; label: string }) => {
    const v = typeof obj?.[key] === "string" ? (obj[key] as string).trim() : "";
    if (opts.required && !v) errors[path] = `Escribe ${opts.label}.`;
    else if (v.length > opts.max) errors[path] = `Máximo ${opts.max} caracteres.`;
    return v.slice(0, opts.max);
  };
  /** Enlace interno ("/productos") o externo seguro (https://). */
  const href = (obj: Raw, key: string, path: string) => {
    const v = str(obj, key, path, { max: 300, required: true, label: "el enlace" });
    if (v && !/^\/(?!\/)[^\s]*$/.test(v) && !/^https:\/\/[^\s]+$/.test(v)) errors[path] = "Usa un enlace que empiece con / (p. ej. /productos) o con https://";
    return v;
  };
  const image = (obj: Raw, key: string, path: string) => {
    const v = str(obj, key, path, { max: 500, label: "la imagen" });
    if (v && !/^\/(?!\/)[\w\-./]+$/.test(v) && !/^https:\/\/[^\s]+$/.test(v)) errors[path] = "Usa una ruta de la carpeta public (p. ej. /banners/navidad.webp) o una dirección https://";
    return v;
  };
  const oneOf = <T extends string>(obj: Raw, key: string, options: readonly T[], fallback: T): T => (options.includes(obj?.[key] as T) ? (obj[key] as T) : fallback);
  const bool = (obj: Raw, key: string) => obj?.[key] === true;
  return { str, href, image, oneOf, bool };
}

const list = (v: unknown) => (Array.isArray(v) ? (v as Raw[]) : []);

/** Valida y limpia cada bloque. Devuelve el valor listo para guardar. */
function clean(block: ContentBlock, raw: unknown, errors: Errors): SiteContent[ContentBlock] {
  const r = reader(errors);
  const obj = (raw ?? {}) as Raw;
  switch (block) {
    case "announcements": {
      const items = list(raw).slice(0, 5);
      if (!items.length) errors.announcements = "Agrega al menos un mensaje.";
      return items.map((m, i): AnnouncementMessage => {
        const full = r.str(m, "full", `announcements.${i}.full`, { max: 90, required: true, label: "el mensaje" });
        const short = r.str(m, "short", `announcements.${i}.short`, { max: 45, label: "la versión corta" }) || full.slice(0, 45);
        const icon = r.oneOf(m, "icon", ["truck", "cart", "none"] as const, "none");
        return icon === "none" ? { full, short } : { full, short, icon };
      });
    }
    case "slides": {
      const items = list(raw).slice(0, 5);
      if (!items.length) errors.slides = "Agrega al menos una diapositiva.";
      return items.map((s, i): HeroSlide => {
        const p = `slides.${i}`;
        const src = r.image(s, "imageSrc", `${p}.imageSrc`);
        const alt = r.str(s, "imageAlt", `${p}.imageAlt`, { max: 140, label: "la descripción de la imagen" });
        if (src && !alt) errors[`${p}.imageAlt`] = "Describe la imagen para personas con lector de pantalla.";
        const cta = (s.cta ?? {}) as Raw;
        return {
          id: typeof s.id === "string" && /^[\w-]{1,40}$/.test(s.id) ? s.id : `slide-${i + 1}`,
          eyebrow: r.str(s, "eyebrow", `${p}.eyebrow`, { max: 40, label: "la etiqueta" }),
          title: r.str(s, "title", `${p}.title`, { max: 70, required: true, label: "el título" }),
          text: r.str(s, "text", `${p}.text`, { max: 160, label: "el texto" }),
          cta: { label: r.str(cta, "label", `${p}.cta.label`, { max: 30, required: true, label: "el texto del botón" }), href: r.href(cta, "href", `${p}.cta.href`) },
          tone: r.oneOf(s, "tone", ["pink", "blue", "white"] as const, "blue"),
          icon: r.oneOf(s, "icon", ["smartphone", "charger", "truck"] as const, "smartphone"),
          ...(src ? { image: { src, alt } } : {}),
        };
      });
    }
    case "midBanner": {
      const cta = (obj.cta ?? {}) as Raw;
      return {
        enabled: r.bool(obj, "enabled"),
        eyebrow: r.str(obj, "eyebrow", "midBanner.eyebrow", { max: 30, required: true, label: "la etiqueta" }),
        title: r.str(obj, "title", "midBanner.title", { max: 60, required: true, label: "el título" }),
        text: r.str(obj, "text", "midBanner.text", { max: 160, label: "el texto" }),
        cta: { label: r.str(cta, "label", "midBanner.cta.label", { max: 30, required: true, label: "el texto del botón" }), href: r.href(cta, "href", "midBanner.cta.href") },
        icon: r.oneOf(obj, "icon", ["truck", "charger", "smartphone"] as const, "truck"),
      };
    }
    case "giftBanner": {
      const cta = (obj.cta ?? {}) as Raw;
      return {
        enabled: r.bool(obj, "enabled"),
        eyebrow: r.str(obj, "eyebrow", "giftBanner.eyebrow", { max: 30, required: true, label: "la etiqueta" }),
        title: r.str(obj, "title", "giftBanner.title", { max: 50, required: true, label: "el título" }),
        highlight: r.str(obj, "highlight", "giftBanner.highlight", { max: 50, label: "la frase resaltada" }),
        text: r.str(obj, "text", "giftBanner.text", { max: 160, label: "el texto" }),
        cta: { label: r.str(cta, "label", "giftBanner.cta.label", { max: 30, required: true, label: "el texto del botón" }), href: r.href(cta, "href", "giftBanner.cta.href") },
      };
    }
    case "sectionTitles": {
      const known = Object.keys(defaultSiteContent().sectionTitles);
      return Object.fromEntries(known.map((slug) => [slug, r.str(obj, slug, `sectionTitles.${slug}`, { max: 60, required: true, label: "el título" })]));
    }
    case "discover":
      return {
        title: r.str(obj, "title", "discover.title", { max: 40, required: true, label: "el título" }),
        subtitle: r.str(obj, "subtitle", "discover.subtitle", { max: 90, label: "el subtítulo" }),
      };
    case "customerNote":
      return { enabled: r.bool(obj, "enabled"), text: r.str(obj, "text", "customerNote.text", { max: 140, required: true, label: "el mensaje" }) };
  }
}

/** Guarda un bloque. El formulario envía { block, payload (JSON) }. */
export async function saveContentAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const block = String(form.get("block") ?? "") as ContentBlock;
  if (!BLOCKS.includes(block)) return { error: "Bloque desconocido." };
  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get("payload") ?? "null").slice(0, 50_000));
  } catch {
    return { error: "No se pudo leer el formulario. Recarga la página e intenta de nuevo." };
  }
  const errors: Errors = {};
  const value = clean(block, raw, errors);
  if (Object.keys(errors).length) return { error: "Revisa los campos marcados.", fieldErrors: errors };
  await saveContentBlock(block, value as SiteContent[typeof block]);
  revalidatePath("/", "layout");
  return { success: `${contentBlockLabels[block]}: cambios publicados en la tienda.` };
}

/** Vuelve un bloque a sus valores originales. */
export async function resetContentAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const block = String(form.get("block") ?? "") as ContentBlock;
  if (!BLOCKS.includes(block)) return { error: "Bloque desconocido." };
  await resetContentBlock(block);
  revalidatePath("/", "layout");
  return { success: `${contentBlockLabels[block]}: se restauraron los valores originales.` };
}

"use client";

import { useState } from "react";
import { BatteryCharging, Heart, Plus, ShoppingCart, Smartphone, Truck } from "lucide-react";
import type { HeroSlide } from "@/types/content";
import type { ContentBlock, SiteContent } from "@/types/site-content";
import { contentBlockLabels } from "@/lib/site-content";
import { PromoBanner } from "@/components/promo-banner";
import { GiftBanner } from "@/components/gift-banner";
import { BlockCard } from "@/components/admin/content/block-card";
import { ListItem, SelectField, TextField, Toggle, move } from "@/components/admin/content/controls";

type Props = { content: SiteContent; defaults: SiteContent; edited: ContentBlock[]; sectionNames: Record<string, string> };

const addBtn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border px-4 text-sm font-semibold text-muted transition-colors hover:border-primary hover:text-primary-strong";
const slideIcons = { smartphone: Smartphone, charger: BatteryCharging, truck: Truck };

/** Aviso de bloque oculto en la vista previa. */
function Hidden({ children, enabled }: { children: React.ReactNode; enabled: boolean }) {
  return (
    <div className="relative">
      <div className={enabled ? "" : "opacity-40 grayscale"}>{children}</div>
      {!enabled && <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground px-4 py-1.5 text-sm font-semibold text-white">Oculto en la tienda</p>}
    </div>
  );
}

function SlidePreview({ slide }: { slide: HeroSlide }) {
  const Icon = slideIcons[slide.icon];
  return (
    <div className={`grid items-center gap-4 rounded-xl px-5 py-6 sm:grid-cols-[1.4fr_1fr] sm:px-8 ${slide.tone === "white" ? "bg-gradient-to-br from-primary-soft via-card to-primary-soft" : "bg-primary-soft"}`}>
      <div>
        {slide.eyebrow && <p className="text-xs font-bold uppercase tracking-[.2em] text-primary-strong">{slide.eyebrow}</p>}
        <p className="mt-2 text-2xl font-black leading-tight tracking-[-.03em] sm:text-3xl">{slide.title || "Título de la diapositiva"}</p>
        {slide.text && <p className="mt-2 text-sm text-muted">{slide.text}</p>}
        <span className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-primary-strong px-5 text-sm font-bold text-white">{slide.cta.label || "Botón"}</span>
      </div>
      <div className="hidden justify-center sm:flex">
        {slide.image?.src ? (
          <img src={slide.image.src} alt="" className="aspect-square w-full max-w-[10rem] rounded-xl object-cover" />
        ) : (
          <div className="grid aspect-square w-full max-w-[9rem] place-items-center rounded-full bg-card/80">
            <Icon className="size-14 text-primary" strokeWidth={1.25} />
          </div>
        )}
      </div>
    </div>
  );
}

export function ContentEditor({ content, defaults, edited, sectionNames }: Props) {
  const [activeSlide, setActiveSlide] = useState(0);
  const isEdited = (b: ContentBlock) => edited.includes(b);
  const card = <K extends ContentBlock>(block: K) => ({ block, title: contentBlockLabels[block], saved: content[block], defaults: defaults[block], edited: isEdited(block) });

  return (
    <div className="grid gap-6 lg:grid-cols-[13rem_1fr] lg:items-start">
      {/* Índice de bloques */}
      <nav aria-label="Bloques de contenido" className="lg:sticky lg:top-24">
        <ul className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 lg:flex-col">
          {(Object.keys(contentBlockLabels) as ContentBlock[]).map((b) => (
            <li key={b} className="shrink-0">
              <a href={`#${b}`} className="flex min-h-10 items-center justify-between gap-2 rounded-lg px-3 text-sm font-medium text-muted hover:bg-card hover:text-foreground">
                {contentBlockLabels[b]}
                {isEdited(b) && <span aria-label="editado" className="size-2 rounded-full bg-primary" />}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid min-w-0 gap-6">
        <BlockCard
          {...card("announcements")}
          description="Mensajes de la franja roja de arriba. Rotan cada 3 segundos, en este orden."
          where={{ href: "/", label: "Ver en la tienda" }}
          preview={(list) => (
            <ul className="grid gap-2">
              {list.map((m, i) => {
                const Icon = m.icon === "truck" ? Truck : m.icon === "cart" ? ShoppingCart : null;
                return (
                  <li key={i} className="flex items-center justify-center gap-2 rounded-lg bg-announcement px-4 py-2 text-center text-sm font-semibold text-announcement-foreground">
                    {Icon && <Icon className="size-4 shrink-0" strokeWidth={2.25} />}
                    <span className="truncate">{m.full || "Mensaje"}</span>
                  </li>
                );
              })}
            </ul>
          )}
        >
          {(list, set, errors) => (
            <>
              {errors.announcements && <p className="text-sm font-medium text-danger">{errors.announcements}</p>}
              <ol className="grid gap-3">
                {list.map((m, i) => (
                  <ListItem key={i} title={`Mensaje ${i + 1}`} index={i} total={list.length} onMove={(to) => set(move(list, i, to))} onRemove={() => set(list.filter((_, j) => j !== i))}>
                    <TextField label="Mensaje" value={m.full} onChange={(full) => set(list.map((x, j) => (j === i ? { ...x, full } : x)))} max={90} required error={errors[`announcements.${i}.full`]} />
                    <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
                      <TextField
                        label="Versión corta (celulares)"
                        hint="Se muestra en pantallas angostas para que quepa en una línea. Si la dejas vacía, se recorta el mensaje."
                        value={m.short}
                        onChange={(short) => set(list.map((x, j) => (j === i ? { ...x, short } : x)))}
                        max={45}
                        error={errors[`announcements.${i}.short`]}
                      />
                      <SelectField
                        label="Ícono animado"
                        value={m.icon ?? "none"}
                        onChange={(icon) => set(list.map((x, j) => (j === i ? { full: x.full, short: x.short, ...(icon === "none" ? {} : { icon }) } : x)))}
                        options={[
                          { value: "none", label: "Sin ícono" },
                          { value: "truck", label: "Camión de envío" },
                          { value: "cart", label: "Carrito de compras" },
                        ]}
                      />
                    </div>
                  </ListItem>
                ))}
              </ol>
              {list.length < 5 && (
                <button type="button" onClick={() => set([...list, { full: "", short: "" }])} className={addBtn}>
                  <Plus aria-hidden className="size-4" /> Agregar mensaje
                </button>
              )}
            </>
          )}
        </BlockCard>

        <BlockCard
          {...card("slides")}
          description="Diapositivas del carrusel grande al inicio de la página. Cambian solas cada 5 segundos."
          where={{ href: "/", label: "Ver en la tienda" }}
          preview={(slides) => {
            const i = Math.min(activeSlide, slides.length - 1);
            return slides[i] ? <SlidePreview slide={slides[i]} /> : null;
          }}
        >
          {(slides, set, errors) => {
            const update = (i: number, patch: Partial<HeroSlide>) => set(slides.map((s, j) => (j === i ? { ...s, ...patch } : s)));
            return (
              <>
                {errors.slides && <p className="text-sm font-medium text-danger">{errors.slides}</p>}
                <div role="tablist" aria-label="Diapositiva en la vista previa" className="flex flex-wrap gap-2">
                  {slides.map((s, i) => (
                    <button
                      key={s.id + i}
                      type="button"
                      role="tab"
                      aria-selected={i === Math.min(activeSlide, slides.length - 1)}
                      onClick={() => setActiveSlide(i)}
                      className="min-h-10 rounded-full border border-border px-4 text-sm font-medium aria-selected:border-primary-strong aria-selected:bg-primary-soft aria-selected:text-primary-strong"
                    >
                      Ver diapositiva {i + 1}
                    </button>
                  ))}
                </div>
                <ol className="grid gap-3">
                  {slides.map((s, i) => (
                    <ListItem
                      key={s.id + i}
                      title={`Diapositiva ${i + 1}`}
                      index={i}
                      total={slides.length}
                      onMove={(to) => set(move(slides, i, to))}
                      onRemove={() => {
                        set(slides.filter((_, j) => j !== i));
                        setActiveSlide(0);
                      }}
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <TextField label="Etiqueta pequeña" hint="Texto azul sobre el título, p. ej. NUEVO EN LA TIENDA." value={s.eyebrow} onChange={(eyebrow) => update(i, { eyebrow })} max={40} error={errors[`slides.${i}.eyebrow`]} />
                        <TextField label="Título" value={s.title} onChange={(title) => update(i, { title })} max={70} required error={errors[`slides.${i}.title`]} />
                      </div>
                      <TextField label="Texto" value={s.text} onChange={(text) => update(i, { text })} max={160} multiline error={errors[`slides.${i}.text`]} />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <TextField label="Texto del botón" value={s.cta.label} onChange={(label) => update(i, { cta: { ...s.cta, label } })} max={30} required error={errors[`slides.${i}.cta.label`]} />
                        <TextField label="Enlace del botón" hint="P. ej. /productos?categoria=accesorios-iphone" value={s.cta.href} onChange={(href) => update(i, { cta: { ...s.cta, href } })} max={300} required error={errors[`slides.${i}.cta.href`]} />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <TextField
                          label="Imagen"
                          hint="Opcional. Ruta en la carpeta public (p. ej. /banners/navidad.webp) o https://. Cuadrada, 720×720 px o más."
                          value={s.image?.src ?? ""}
                          onChange={(src) => update(i, { image: src ? { src, alt: s.image?.alt ?? "" } : undefined })}
                          max={500}
                          error={errors[`slides.${i}.imageSrc`]}
                        />
                        <TextField
                          label="Descripción de la imagen"
                          hint="Para personas con lector de pantalla, p. ej. Funda negra para iPhone 16."
                          value={s.image?.alt ?? ""}
                          onChange={(alt) => s.image && update(i, { image: { ...s.image, alt } })}
                          max={140}
                          error={errors[`slides.${i}.imageAlt`]}
                        />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <SelectField label="Ícono (si no hay imagen)" value={s.icon} onChange={(icon) => update(i, { icon })} options={[
                          { value: "smartphone", label: "Teléfono" },
                          { value: "charger", label: "Cargador" },
                          { value: "truck", label: "Camión de envío" },
                        ]} />
                        <SelectField label="Fondo" value={s.tone === "pink" ? "blue" : s.tone} onChange={(tone) => update(i, { tone })} options={[
                          { value: "blue", label: "Lavanda" },
                          { value: "white", label: "Lavanda con blanco (degradado)" },
                        ]} />
                      </div>
                    </ListItem>
                  ))}
                </ol>
                {slides.length < 5 && (
                  <button
                    type="button"
                    onClick={() => {
                      set([...slides, { id: `slide-${Date.now().toString(36)}`, eyebrow: "", title: "", text: "", cta: { label: "Ver productos", href: "/productos" }, tone: "blue", icon: "smartphone" }]);
                      setActiveSlide(slides.length);
                    }}
                    className={addBtn}
                  >
                    <Plus aria-hidden className="size-4" /> Agregar diapositiva
                  </button>
                )}
              </>
            );
          }}
        </BlockCard>

        <BlockCard
          {...card("midBanner")}
          description="Banner naranja entre las categorías del inicio. No anuncies descuentos que no existan en la tienda."
          where={{ href: "/", label: "Ver en la tienda" }}
          preview={(b) => (
            <Hidden enabled={b.enabled}>
              <PromoBanner banner={b} />
            </Hidden>
          )}
        >
          {(b, set, errors) => (
            <>
              <Toggle label="Mostrar en la tienda" checked={b.enabled} onChange={(enabled) => set({ ...b, enabled })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Etiqueta" value={b.eyebrow} onChange={(eyebrow) => set({ ...b, eyebrow })} max={30} required error={errors["midBanner.eyebrow"]} />
                <TextField label="Título" value={b.title} onChange={(title) => set({ ...b, title })} max={60} required error={errors["midBanner.title"]} />
              </div>
              <TextField label="Texto" value={b.text} onChange={(text) => set({ ...b, text })} max={160} multiline error={errors["midBanner.text"]} />
              <div className="grid gap-4 sm:grid-cols-3">
                <TextField label="Texto del botón" value={b.cta.label} onChange={(label) => set({ ...b, cta: { ...b.cta, label } })} max={30} required error={errors["midBanner.cta.label"]} />
                <TextField label="Enlace del botón" value={b.cta.href} onChange={(href) => set({ ...b, cta: { ...b.cta, href } })} max={300} required error={errors["midBanner.cta.href"]} />
                <SelectField label="Ícono" value={b.icon} onChange={(icon) => set({ ...b, icon })} options={[
                  { value: "truck", label: "Camión de envío" },
                  { value: "charger", label: "Cargador" },
                  { value: "smartphone", label: "Teléfono" },
                ]} />
              </div>
            </>
          )}
        </BlockCard>

        <BlockCard
          {...card("giftBanner")}
          description="Banner rojo con la caja de regalo animada. Si anuncias un precio, asegúrate de que el servicio se pueda pedir."
          where={{ href: "/", label: "Ver en la tienda" }}
          preview={(b) => (
            <Hidden enabled={b.enabled}>
              <GiftBanner banner={b} />
            </Hidden>
          )}
        >
          {(b, set, errors) => (
            <>
              <Toggle label="Mostrar en la tienda" checked={b.enabled} onChange={(enabled) => set({ ...b, enabled })} />
              <div className="grid gap-4 sm:grid-cols-3">
                <TextField label="Etiqueta" value={b.eyebrow} onChange={(eyebrow) => set({ ...b, eyebrow })} max={30} required error={errors["giftBanner.eyebrow"]} />
                <TextField label="Título" value={b.title} onChange={(title) => set({ ...b, title })} max={50} required error={errors["giftBanner.title"]} />
                <TextField label="Frase resaltada (amarilla)" value={b.highlight} onChange={(highlight) => set({ ...b, highlight })} max={50} error={errors["giftBanner.highlight"]} />
              </div>
              <TextField label="Texto" value={b.text} onChange={(text) => set({ ...b, text })} max={160} multiline error={errors["giftBanner.text"]} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Texto del botón" value={b.cta.label} onChange={(label) => set({ ...b, cta: { ...b.cta, label } })} max={30} required error={errors["giftBanner.cta.label"]} />
                <TextField label="Enlace del botón" value={b.cta.href} onChange={(href) => set({ ...b, cta: { ...b.cta, href } })} max={300} required error={errors["giftBanner.cta.href"]} />
              </div>
            </>
          )}
        </BlockCard>

        <BlockCard {...card("sectionTitles")} description="Títulos de las tiras de productos del inicio. Los productos de cada tira salen de su categoría." where={{ href: "/", label: "Ver en la tienda" }}>
          {(titles, set, errors) => (
            <div className="grid gap-4 sm:grid-cols-2">
              {Object.keys(titles).map((slug) => (
                <TextField
                  key={slug}
                  label={sectionNames[slug] ?? slug}
                  hint={slug === "combos" ? "Tira de combos (se crean en Combos)." : `Categoría: ${slug}`}
                  value={titles[slug]}
                  onChange={(v) => set({ ...titles, [slug]: v })}
                  max={60}
                  required
                  error={errors[`sectionTitles.${slug}`]}
                />
              ))}
            </div>
          )}
        </BlockCard>

        <BlockCard {...card("discover")} description="Botón que despliega más categorías, al final del inicio." where={{ href: "/", label: "Ver en la tienda" }}>
          {(d, set, errors) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Título" value={d.title} onChange={(title) => set({ ...d, title })} max={40} required error={errors["discover.title"]} />
              <TextField label="Subtítulo" value={d.subtitle} onChange={(subtitle) => set({ ...d, subtitle })} max={90} error={errors["discover.subtitle"]} />
            </div>
          )}
        </BlockCard>

        <BlockCard
          {...card("customerNote")}
          description="Mensaje con corazón antes del pie de página."
          where={{ href: "/", label: "Ver en la tienda" }}
          preview={(n) => (
            <Hidden enabled={n.enabled}>
              <div className="mx-auto flex max-w-xl flex-col items-center gap-3 rounded-xl bg-card px-6 py-6 text-center shadow-card">
                <Heart className="size-7 text-accent" strokeWidth={1.75} />
                <p className="text-base font-semibold sm:text-lg">{n.text || "Mensaje"}</p>
              </div>
            </Hidden>
          )}
        >
          {(n, set, errors) => (
            <>
              <Toggle label="Mostrar en la tienda" checked={n.enabled} onChange={(enabled) => set({ ...n, enabled })} />
              <TextField label="Mensaje" value={n.text} onChange={(text) => set({ ...n, text })} max={140} multiline required error={errors["customerNote.text"]} />
            </>
          )}
        </BlockCard>
      </div>
    </div>
  );
}

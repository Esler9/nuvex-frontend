"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { FileText, FolderTree, ImagePlus, Info, Tag } from "lucide-react";
import { saveProductAction } from "@/app/admin/actions";
import { Alert, Field, SubmitButton, describedBy, inputClass, useFormAction } from "@/components/admin/fields";
import type { WcAdminCategory, WcAdminProduct } from "@/types/admin";

/** Estados de publicación con el color de la paleta que los identifica. */
const statusOptions = [
  { value: "publish", label: "Publicado", hint: "Visible en la tienda", dot: "bg-success", checked: "peer-checked:border-success peer-checked:bg-success/10" },
  { value: "draft", label: "Borrador", hint: "Oculto, en preparación", dot: "bg-strike", checked: "peer-checked:border-foreground/40 peer-checked:bg-surface" },
  { value: "pending", label: "Pendiente", hint: "Esperando revisión", dot: "bg-accent", checked: "peer-checked:border-accent peer-checked:bg-accent-soft" },
  { value: "private", label: "Privado", hint: "Solo administradores", dot: "bg-primary", checked: "peer-checked:border-primary peer-checked:bg-primary-soft" },
];

const stockOptions = [
  { value: "instock", label: "En existencia", dot: "bg-success", checked: "peer-checked:border-success peer-checked:bg-success/10" },
  { value: "outofstock", label: "Agotado", dot: "bg-danger", checked: "peer-checked:border-danger peer-checked:bg-promo-soft" },
  { value: "onbackorder", label: "Bajo pedido", dot: "bg-accent", checked: "peer-checked:border-accent peer-checked:bg-accent-soft" },
];

/** Tarjeta de sección con ícono de color: cada bloque del formulario se reconoce de un vistazo. */
function Section({ icon, tone, title, subtitle, children, as = "section" }: { icon: ReactNode; tone: string; title: string; subtitle?: string; children: ReactNode; as?: "section" | "fieldset" }) {
  const Wrapper = as;
  const head = (
    <div className="flex items-center gap-3">
      <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}>
        {icon}
      </span>
      <div>
        <span className="block text-base font-bold">{title}</span>
        {subtitle && <span className="block text-xs font-normal text-muted">{subtitle}</span>}
      </div>
    </div>
  );
  return (
    <Wrapper className="grid gap-4 rounded-2xl border border-border bg-card p-4 shadow-card sm:p-6">
      {as === "fieldset" ? <legend className="contents">{head}</legend> : <h2>{head}</h2>}
      {children}
    </Wrapper>
  );
}

const money = (v: string) => {
  const n = Number(v.replace(/[Qq\s,]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
};
const gtq = (n: number) => new Intl.NumberFormat("es-GT", { style: "currency", currency: "GTQ" }).format(n);

type Props = {
  product?: WcAdminProduct;
  categories: WcAdminCategory[];
  mediaEnabled: boolean;
  /** Dentro del modal de la lista: al guardar no cambia de página, avisa con onSaved. */
  onSaved?: () => void;
  onCancel?: () => void;
};

export function ProductForm({ product, categories, mediaEnabled, onSaved, onCancel }: Props) {
  const { state, pending, onSubmit } = useFormAction(saveProductAction);
  const inModal = Boolean(onSaved);
  const [manageStock, setManageStock] = useState(product?.manage_stock ?? false);
  const [regular, setRegular] = useState(product?.regular_price ?? "");
  const [sale, setSale] = useState(product?.sale_price ?? "");
  const [kept, setKept] = useState(() => new Set(product?.images.map((i) => i.id)));
  const errors = state?.fieldErrors ?? {};
  const isSimple = !product || product.type === "simple";
  const selected = new Set(product?.categories.map((c) => c.id));

  useEffect(() => {
    if (state?.success) onSaved?.();
  }, [state, onSaved]);

  const regularN = money(regular);
  const saleN = money(sale);
  const off = regularN > 0 && saleN > 0 && saleN < regularN ? Math.round((1 - saleN / regularN) * 100) : 0;
  const saleInvalid = saleN > 0 && regularN > 0 && saleN >= regularN;

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      {state?.error && <Alert>{state.error}</Alert>}
      {product && <input type="hidden" name="id" value={product.id} />}
      {inModal && <input type="hidden" name="mode" value="modal" />}

      <Section icon={<Info className="size-5" />} tone="bg-primary-soft text-primary-strong" title="General" subtitle="Nombre, estado y código del producto">
        <Field name="name" label="Nombre" required error={errors.name}>
          <input {...describedBy("name", undefined, errors.name)} defaultValue={product?.name} required maxLength={200} placeholder="Ej. Funda de silicona iPhone 16" className={inputClass} />
        </Field>

        <fieldset>
          <legend className="text-sm font-medium">Estado</legend>
          <div className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {statusOptions.map((o) => (
              <label key={o.value} className="cursor-pointer">
                <input type="radio" name="status" value={o.value} defaultChecked={(product?.status ?? "draft") === o.value} className="peer sr-only" />
                <span className={`flex h-full flex-col gap-0.5 rounded-xl border-2 border-border px-3 py-2 transition-colors hover:bg-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${o.checked}`}>
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <span aria-hidden className={`size-2.5 rounded-full ${o.dot}`} />
                    {o.label}
                  </span>
                  <span className="text-xs text-muted">{o.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field name="sku" label="SKU" hint="Opcional. Código único para identificar el producto.">
          <input {...describedBy("sku", true)} defaultValue={product?.sku} maxLength={100} className={`${inputClass} sm:max-w-xs`} />
        </Field>
      </Section>

      <Section icon={<Tag className="size-5" />} tone="bg-accent-soft text-accent-text" title="Precio y existencias" subtitle="Lo que paga el cliente y cuántos hay">
        {isSimple ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="regular_price" label="Precio regular (Q)" error={errors.regular_price}>
                <input {...describedBy("regular_price", undefined, errors.regular_price)} value={regular} onChange={(e) => setRegular(e.target.value)} inputMode="decimal" placeholder="149.99" className={inputClass} />
              </Field>
              <Field name="sale_price" label="Precio de oferta (Q)" hint="Déjalo vacío si no hay oferta real." error={errors.sale_price ?? (saleInvalid ? "Debe ser menor que el precio regular." : undefined)}>
                <input {...describedBy("sale_price", true, errors.sale_price ?? (saleInvalid ? "x" : undefined))} value={sale} onChange={(e) => setSale(e.target.value)} inputMode="decimal" placeholder="Opcional" className={inputClass} />
              </Field>
            </div>

            {/* Vista previa del precio tal como se ve en la tarjeta de la tienda */}
            {regularN > 0 && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-background px-4 py-3" aria-live="polite">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted">Así se verá</span>
                <span className="text-xl font-black tabular-nums">{gtq(off ? saleN : regularN)}</span>
                {off > 0 && (
                  <>
                    <s className="text-sm text-strike">{gtq(regularN)}</s>
                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">{off}% OFF</span>
                  </>
                )}
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" name="manage_stock" checked={manageStock} onChange={(e) => setManageStock(e.target.checked)} className="peer sr-only" />
              <span aria-hidden className="relative h-6 w-11 shrink-0 rounded-full bg-pending transition-colors peer-checked:bg-primary-strong peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-all peer-checked:after:left-[22px]" />
              <span>
                <span className="block text-sm font-medium">Controlar inventario por cantidad</span>
                <span className="block text-xs text-muted">WooCommerce descuenta cada venta y marca “Agotado” al llegar a 0.</span>
              </span>
            </label>

            {manageStock ? (
              <Field name="stock_quantity" label="Cantidad en existencia" error={errors.stock_quantity}>
                <input {...describedBy("stock_quantity", undefined, errors.stock_quantity)} type="number" min={0} step={1} defaultValue={product?.stock_quantity ?? 0} className={`${inputClass} sm:max-w-40`} />
              </Field>
            ) : (
              <fieldset>
                <legend className="text-sm font-medium">Disponibilidad</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {stockOptions.map((o) => (
                    <label key={o.value} className="cursor-pointer">
                      <input type="radio" name="stock_status" value={o.value} defaultChecked={(product?.stock_status ?? "instock") === o.value} className="peer sr-only" />
                      <span className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-border px-4 text-sm font-semibold transition-colors hover:bg-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${o.checked}`}>
                        <span aria-hidden className={`size-2.5 rounded-full ${o.dot}`} />
                        {o.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </>
        ) : (
          <Alert tone="info">
            Este producto tiene <strong>variaciones</strong> (colores, capacidades…). El precio y las existencias de cada variación se editan en WooCommerce (wp-admin → Productos).
          </Alert>
        )}
      </Section>

      <Section icon={<FileText className="size-5" />} tone="bg-navy/10 text-navy" title="Descripción" subtitle="Lo que lee el cliente en la página del producto">
        <Field name="short_description" label="Descripción corta" hint="Un resumen de una o dos líneas. Se admite HTML básico.">
          <textarea {...describedBy("short_description", true)} defaultValue={product?.short_description} rows={3} className={inputClass} />
        </Field>
        <Field name="description" label="Descripción completa" hint="Se admite HTML. La ficha del producto extrae características, especificaciones y preguntas de aquí.">
          <textarea {...describedBy("description", true)} defaultValue={product?.description} rows={8} className={`${inputClass} font-mono text-xs`} />
        </Field>
      </Section>

      <Section as="fieldset" icon={<FolderTree className="size-5" />} tone="bg-primary-soft text-primary-strong" title="Categorías" subtitle="Dónde aparece en la tienda">
        {categories.length ? (
          <div className="flex max-h-60 flex-wrap gap-2 overflow-y-auto">
            {categories.map((c) => (
              <label key={c.id} className="cursor-pointer">
                <input type="checkbox" name="categories" value={c.id} defaultChecked={selected.has(c.id)} className="peer sr-only" />
                <span className="inline-flex min-h-10 items-center rounded-full border-2 border-border px-3.5 text-sm font-medium transition-colors hover:bg-surface peer-checked:border-primary-strong peer-checked:bg-primary-soft peer-checked:text-primary-strong peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
                  {c.parent ? "↳ " : ""}
                  {c.name}
                </span>
              </label>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            Aún no hay categorías. <Link href="/admin/categorias/nueva" className="font-medium text-primary-strong underline">Crea una</Link>.
          </p>
        )}
      </Section>

      <Section as="fieldset" icon={<ImagePlus className="size-5" />} tone="bg-success/10 text-success" title="Imágenes" subtitle="La primera es la principal (la que sale en la tarjeta)">
        {product?.images.length ? (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {product.images.map((img, i) => {
              const keep = kept.has(img.id);
              return (
                <li key={img.id}>
                  <label className="block cursor-pointer">
                    <input
                      type="checkbox"
                      name="keep_images"
                      value={img.id}
                      checked={keep}
                      onChange={(e) => setKept((prev) => {
                        const next = new Set(prev);
                        if (e.target.checked) next.add(img.id);
                        else next.delete(img.id);
                        return next;
                      })}
                      className="peer sr-only"
                    />
                    <span className={`relative block aspect-square overflow-hidden rounded-xl border-2 bg-image-well transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${keep ? "border-success" : "border-danger opacity-40"}`}>
                      <img src={img.src} alt={img.alt || `Imagen ${i + 1} de ${product.name}`} width={160} height={160} loading="lazy" className="size-full object-contain p-1" />
                      {i === 0 && keep && <span className="absolute left-1.5 top-1.5 rounded-full bg-primary-strong px-2 py-0.5 text-[10px] font-bold text-white">Principal</span>}
                    </span>
                    <span className={`mt-1 block text-center text-xs font-medium ${keep ? "text-success" : "text-danger"}`}>{keep ? "Se conserva" : "Se quitará"}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted">Este producto aún no tiene imágenes.</p>
        )}
        <Field
          name="images"
          label="Agregar imágenes"
          hint={mediaEnabled ? "JPG, PNG o WebP cuadradas (1200 × 1200 px recomendado), máximo 4 MB cada una y hasta 4 por vez." : "Configura WP_API_USER y WP_APPLICATION_PASSWORD en el servidor para subir imágenes."}
          error={errors.images}
        >
          <input
            {...describedBy("images", true, errors.images)}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={!mediaEnabled}
            className="block w-full rounded-xl border-2 border-dashed border-border bg-background p-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-success/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-success disabled:opacity-60"
          />
        </Field>
      </Section>

      <div className={`flex flex-wrap items-center gap-3 border-t border-border bg-card/95 py-4 backdrop-blur ${inModal ? "sticky -bottom-4 -mx-4 px-4 sm:-bottom-6 sm:-mx-6 sm:px-6" : "rounded-2xl px-4 shadow-card"}`}>
        <SubmitButton pending={pending}>{product ? "Guardar cambios" : "Crear producto"}</SubmitButton>
        {onCancel ? (
          <button type="button" onClick={onCancel} className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-muted hover:text-foreground">
            Cancelar
          </button>
        ) : (
          <Link href="/admin/productos" className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-muted hover:text-foreground">Cancelar</Link>
        )}
      </div>
    </form>
  );
}

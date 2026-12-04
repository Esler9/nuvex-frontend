"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, Search, X } from "lucide-react";
import type { Combo } from "@/types/combos";
import { saveComboAction, type InventoryItem } from "@/app/admin/combo-actions";
import { Alert, Field, SubmitButton, describedBy, inputClass, useFormAction } from "@/components/admin/fields";
import { gtq } from "@/lib/format";

const section = "grid gap-4 rounded-xl border border-border bg-card p-4 sm:p-6";
const day = (iso?: string) => (iso ? iso.slice(0, 10) : "");

type Props = { combo?: Combo; inventory: InventoryItem[] };

export function ComboForm({ combo, inventory }: Props) {
  const { state, pending, onSubmit } = useFormAction(saveComboAction);
  const errors = state?.fieldErrors ?? {};
  const [items, setItems] = useState(combo?.items ?? []);
  const [query, setQuery] = useState("");
  const [price, setPrice] = useState(combo ? (combo.price / 100).toFixed(2) : "");

  const byId = useMemo(() => new Map(inventory.map((p) => [p.id, p])), [inventory]);
  const q = query.trim().toLowerCase();
  const hits = q.length >= 2 ? inventory.filter((p) => p.name.toLowerCase().includes(q) && !items.some((i) => i.productId === p.id)).slice(0, 8) : [];

  const regular = items.reduce((sum, i) => sum + (byId.get(i.productId)?.price ?? 0) * i.quantity, 0);
  const priceCents = Math.round(Number(price.replace(/[Qq\s,]/g, "")) * 100);
  const discount = regular > 0 && priceCents > 0 && priceCents < regular ? Math.round((1 - priceCents / regular) * 100) : 0;
  const soldOut = items.some((i) => byId.get(i.productId)?.inStock === false);

  const setQty = (id: number, qty: number) => setItems((prev) => prev.map((i) => (i.productId === id ? { ...i, quantity: Math.min(Math.max(qty, 1), 10) } : i)));

  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      {state?.error && <Alert>{state.error}</Alert>}
      {combo && <input type="hidden" name="id" value={combo.id} />}

      <section className={section}>
        <Field name="name" label="Nombre del combo" hint="Lo ven los clientes, p. ej. Combo Protección iPhone 16 Pro Max." required error={errors.name}>
          <input {...describedBy("name", true, errors.name)} defaultValue={combo?.name} maxLength={80} required className={inputClass} />
        </Field>
        <Field name="description" label="Descripción" hint="Opcional. Se muestra en la página del combo.">
          <textarea {...describedBy("description", true)} defaultValue={combo?.description} maxLength={300} rows={3} className={inputClass} />
        </Field>
        <Field name="image" label="Foto del combo" hint="Opcional. Ruta en la carpeta public (p. ej. /combos/proteccion.webp) o dirección https://. Sin foto se muestran las miniaturas de los productos." error={errors.image}>
          <input {...describedBy("image", true, errors.image)} defaultValue={combo?.image} maxLength={500} className={inputClass} />
        </Field>
      </section>

      <section className={section}>
        <div className="grid gap-2">
          <label htmlFor="combo-search" className="text-sm font-medium">
            Productos incluidos
          </label>
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input id="combo-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar en el inventario" autoComplete="off" className={`${inputClass} pl-9`} />
            {hits.length > 0 && (
              <ul className="absolute inset-x-0 top-full z-10 mt-1 max-h-64 overflow-auto rounded-lg border border-border bg-card shadow-card-hover">
                {hits.map((h) => (
                  <li key={h.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setItems((prev) => [...prev, { productId: h.id, quantity: 1 }]);
                        setQuery("");
                      }}
                      className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-surface"
                    >
                      <span>{h.name}</span>
                      <span className="shrink-0 text-muted">
                        {gtq(h.price)}
                        {!h.inStock && " · Agotado"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="text-xs text-muted">Los productos con variaciones (colores, capacidades) no se pueden incluir por ahora.</p>
        </div>

        {items.length > 0 && (
          <ul className="divide-y divide-border rounded-lg border border-border">
            {items.map((item) => {
              const p = byId.get(item.productId);
              return (
                <li key={item.productId} className="flex flex-wrap items-center gap-3 p-3">
                  <input type="hidden" name="items" value={`${item.productId}:${item.quantity}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{p?.name ?? `Producto #${item.productId}`}</p>
                    <p className="text-xs text-muted">
                      {p ? gtq(p.price) : "No disponible"} c/u{p?.inStock === false && " · Agotado"}
                    </p>
                  </div>
                  <div className="flex items-center rounded-full border border-border" role="group" aria-label={`Cantidad de ${p?.name ?? "producto"}`}>
                    <button type="button" onClick={() => setQty(item.productId, item.quantity - 1)} aria-label="Quitar uno" className="grid size-9 place-items-center rounded-full hover:bg-surface">
                      <Minus aria-hidden className="size-3.5" />
                    </button>
                    <span className="min-w-6 text-center text-sm font-semibold">{item.quantity}</span>
                    <button type="button" onClick={() => setQty(item.productId, item.quantity + 1)} aria-label="Agregar uno" className="grid size-9 place-items-center rounded-full hover:bg-surface">
                      <Plus aria-hidden className="size-3.5" />
                    </button>
                  </div>
                  <button type="button" onClick={() => setItems((prev) => prev.filter((i) => i.productId !== item.productId))} aria-label={`Quitar ${p?.name ?? "producto"}`} className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface hover:text-danger">
                    <X aria-hidden className="size-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {errors.items && <p className="text-xs font-medium text-danger">{errors.items}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="price" label="Precio especial del combo (Q)" required error={errors.price}>
            <input {...describedBy("price", false, errors.price)} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="399.00" inputMode="decimal" required className={inputClass} />
          </Field>
          <div className="grid content-end gap-1 rounded-lg bg-surface p-3 text-sm" aria-live="polite">
            <p>
              Precio normal (suma): <strong>{gtq(regular)}</strong>
            </p>
            <p>
              Descuento: <strong className="text-success">{discount > 0 ? `COMBO −${discount}%` : "—"}</strong>
            </p>
            {soldOut && <p className="font-medium text-danger">Un producto está agotado: el combo se mostrará “Agotado”.</p>}
          </div>
        </div>
      </section>

      <section className={section}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="startsAt" label="Fecha de inicio" hint="Opcional.">
            <input {...describedBy("startsAt", true)} type="date" defaultValue={day(combo?.startsAt)} className={inputClass} />
          </Field>
          <Field name="endsAt" label="Fecha de fin" hint="Opcional. Termina al final de ese día." error={errors.endsAt}>
            <input {...describedBy("endsAt", true, errors.endsAt)} type="date" defaultValue={day(combo?.endsAt)} className={inputClass} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="active" defaultChecked={combo?.active ?? true} className="size-4 accent-primary-strong" />
          Combo activado
        </label>
      </section>

      <div>
        <SubmitButton pending={pending}>Guardar combo</SubmitButton>
      </div>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, X } from "lucide-react";
import { loadProductForEditAction, type ProductEditData } from "@/app/admin/actions";
import { Alert } from "@/components/admin/fields";
import { ProductForm } from "@/components/admin/product-form";

/**
 * Modal de edición, uno solo para toda la lista. Lo abre cualquier botón con
 * data-edit-product="<id>" y data-edit-name="<nombre>". Al guardar se cierra y la lista se actualiza.
 */
export function ProductEditDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState<{ id: number; name: string }>({ id: 0, name: "" });
  const { id, name } = target;
  const router = useRouter();
  const [data, setData] = useState<ProductEditData | null>(null);
  const [loading, startLoading] = useTransition();
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);

  const open = useCallback((next: { id: number; name: string }) => {
    setTarget(next);
    setSaved(false);
    setDirty(false);
    setData(null);
    ref.current?.showModal();
    startLoading(async () => setData(await loadProductForEditAction(next.id)));
  }, []);

  // Delegación: un solo escucha para todos los botones "Editar" de la lista.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-edit-product]");
      const productId = Number(el?.dataset.editProduct);
      if (!el || !Number.isInteger(productId) || productId < 1) return;
      e.preventDefault();
      open({ id: productId, name: el.dataset.editName ?? "" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  /** Cierra pidiendo confirmación si hay cambios sin guardar. */
  const close = useCallback(() => {
    if (dirty && !window.confirm("Tienes cambios sin guardar. ¿Cerrar de todos modos?")) return;
    ref.current?.close();
  }, [dirty]);

  const onSaved = useCallback(() => {
    setSaved(true);
    setDirty(false);
    router.refresh();
    window.setTimeout(() => ref.current?.close(), 900);
  }, [router]);

  // Esc también pasa por la confirmación de cambios sin guardar.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      close();
    };
    dialog.addEventListener("cancel", onCancel);
    return () => dialog.removeEventListener("cancel", onCancel);
  }, [close]);

  return (
    <>
      <dialog
        ref={ref}
        aria-labelledby="editar-producto-titulo"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="sheet-center m-auto max-h-[92dvh] w-[min(96vw,48rem)] max-w-none overflow-hidden rounded-2xl bg-background p-0 text-foreground shadow-2xl"
      >
        <div className="flex max-h-[inherit] flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-border bg-card py-2 pl-5 pr-2">
            <div className="min-w-0">
              <h2 id="editar-producto-titulo" className="truncate text-lg font-bold">
                Editar producto
              </h2>
              <p className="truncate text-xs text-muted">{name}</p>
            </div>
            <div className="flex shrink-0 items-center">
              <Link href={`/admin/productos/${id}`} className="hidden min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-muted hover:bg-surface hover:text-foreground sm:inline-flex">
                Página completa <ExternalLink aria-hidden className="size-3.5" />
              </Link>
              <button type="button" onClick={close} aria-label="Cerrar" className="grid size-11 place-items-center rounded-full text-muted hover:bg-surface hover:text-foreground">
                <X aria-hidden className="size-5" />
              </button>
            </div>
          </header>

          <div className="overflow-y-auto p-4 sm:p-6" onInput={() => setDirty(true)} onChange={() => setDirty(true)}>
            {saved && (
              <div className="mb-4">
                <Alert tone="success">Cambios guardados en WooCommerce.</Alert>
              </div>
            )}
            {loading || !data ? (
              <div aria-busy="true" aria-live="polite" className="grid gap-4">
                <span className="sr-only">Cargando producto…</span>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-32 animate-pulse rounded-xl bg-card" />
                ))}
              </div>
            ) : data.ok ? (
              <ProductForm key={data.product.id} product={data.product} categories={data.categories} mediaEnabled={data.mediaEnabled} onSaved={onSaved} onCancel={close} />
            ) : (
              <Alert>{data.error}</Alert>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}

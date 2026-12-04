import type { Metadata } from "next";
import Link from "next/link";
import type { Combo } from "@/types/combos";
import { deleteComboAction, toggleComboAction } from "@/app/admin/combo-actions";
import { Alert, ConfirmButton } from "@/components/admin/fields";
import { PageHeader, StatusPill } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/admin/session";
import { getProductById } from "@/lib/api";
import { comboToProduct, isComboLive } from "@/lib/combos";
import { formatDate, gtq } from "@/lib/format";
import { listCombos } from "@/lib/server/combos";

export const metadata: Metadata = { title: "Combos" };

function stateOf(c: Combo, soldOut: boolean) {
  if (!c.active) return { label: "Desactivado", tone: "neutral" as const };
  if (!isComboLive(c)) return c.startsAt && Date.parse(c.startsAt) > Date.now() ? { label: "Programado", tone: "info" as const } : { label: "Terminado", tone: "neutral" as const };
  return soldOut ? { label: "Agotado", tone: "neutral" as const } : { label: "Activo", tone: "success" as const };
}

export default async function CombosAdminPage({ searchParams }: { searchParams: Promise<{ guardado?: string; eliminado?: string }> }) {
  await requireAdmin();
  const [combos, sp] = await Promise.all([listCombos(), searchParams]);
  // Precio normal y existencias actuales de cada combo.
  const resolved = await Promise.all(combos.map(async (c) => comboToProduct(c, await Promise.all(c.items.map((i) => getProductById(i.productId))))));

  return (
    <>
      <PageHeader
        title="Combos"
        description="Varios productos del inventario a un precio especial. Si un producto se agota, el combo se muestra “Agotado”."
        action={{ href: "/admin/combos/nuevo", label: "Nuevo combo" }}
      />
      <div className="grid gap-4">
        {sp.guardado && <Alert tone="success">Combo guardado. La tienda se actualizó.</Alert>}
        {sp.eliminado && <Alert tone="success">Combo eliminado.</Alert>}
        {combos.length ? (
          <ul className="grid gap-3">
            {combos.map((c, i) => {
              const product = resolved[i];
              const state = product ? stateOf(c, product.is_in_stock === false) : { label: "Revisar productos", tone: "neutral" as const };
              const regular = product ? Number(product.prices?.regular_price ?? 0) : 0;
              return (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/admin/combos/${c.id}`} className="font-semibold hover:text-primary-strong hover:underline">
                        {c.name}
                      </Link>
                      <StatusPill tone={state.tone}>{state.label}</StatusPill>
                    </div>
                    <p className="text-sm">
                      {gtq(c.price)}
                      {regular > c.price && <span className="text-muted"> (normal {gtq(regular)})</span>} · {c.items.reduce((n, x) => n + x.quantity, 0)} productos
                    </p>
                    {product?.combo && <p className="text-xs text-muted">{product.combo.items.map((x) => `${x.quantity}× ${x.name}${x.inStock ? "" : " (agotado)"}`).join(" · ")}</p>}
                    {!product && <p className="text-xs font-medium text-danger">Uno de los productos ya no existe en el inventario. Edita el combo.</p>}
                    <p className="text-xs text-muted">
                      {c.startsAt ? `Desde ${formatDate(c.startsAt)}` : "Sin fecha de inicio"} · {c.endsAt ? `hasta ${formatDate(c.endsAt)}` : "sin fecha de fin"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {product && isComboLive(c) && (
                      <Link href={`/productos/${c.slug}`} target="_blank" className="inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm font-medium hover:bg-surface">
                        Ver en la tienda
                      </Link>
                    )}
                    <form action={toggleComboAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <button type="submit" role="switch" aria-checked={c.active} aria-label={`${c.active ? "Desactivar" : "Activar"} ${c.name}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium hover:bg-surface">
                        <span aria-hidden className={`relative h-5 w-9 rounded-full transition-colors ${c.active ? "bg-primary-strong" : "bg-pending"}`}>
                          <span className={`absolute top-0.5 size-4 rounded-full bg-white transition-all ${c.active ? "left-[18px]" : "left-0.5"}`} />
                        </span>
                        {c.active ? "Activado" : "Desactivado"}
                      </button>
                    </form>
                    <form action={deleteComboAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <ConfirmButton message={`¿Eliminar el combo "${c.name}"?`}>Eliminar</ConfirmButton>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="rounded-xl border border-border bg-card p-10 text-center">
            <p className="font-semibold">No hay combos</p>
            <p className="mt-1 text-sm text-muted">Crea uno, por ejemplo protector + vidrio templado + cargador a un precio especial.</p>
          </div>
        )}
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, FilePen, ImageOff, Package, PackageX, Pencil, Plus, Search } from "lucide-react";
import { Alert } from "@/components/admin/fields";
import { ProductEditDialog } from "@/components/admin/product-edit-dialog";
import { requireAdmin } from "@/lib/admin/session";
import { AdminApiError, isWooAdminConfigured, listProducts, productStats } from "@/lib/admin/woo-admin";
import { STATUSES, oneOf } from "@/lib/admin/validation";
import { statusLabel, stockLabel } from "@/lib/admin/labels";
import { formatDecimalMoney } from "@/lib/format";
import type { Paginated, WcAdminProduct } from "@/types/admin";

export const metadata: Metadata = { title: "Productos" };

type Search = { q?: string; estado?: string; existencias?: string; pagina?: string; guardado?: string; eliminado?: string };

/** Colores de la paleta para cada estado de publicación. */
const statusTone: Record<string, string> = {
  publish: "bg-success/10 text-success",
  draft: "bg-surface text-muted",
  pending: "bg-accent-soft text-accent-text",
  private: "bg-primary-soft text-primary-strong",
  future: "bg-primary-soft text-primary-strong",
};

function stockTone(p: WcAdminProduct) {
  if (p.stock_status === "outofstock" || (p.manage_stock && p.stock_quantity !== null && p.stock_quantity <= 0)) return { dot: "bg-danger", text: "text-danger" };
  if (p.stock_status === "onbackorder" || (p.manage_stock && p.stock_quantity !== null && p.stock_quantity <= 5)) return { dot: "bg-accent", text: "text-accent-text" };
  return { dot: "bg-success", text: "text-success" };
}

function discount(p: WcAdminProduct) {
  const regular = Number(p.regular_price);
  const sale = Number(p.sale_price);
  return p.sale_price && regular > 0 && sale > 0 && sale < regular ? Math.round((1 - sale / regular) * 100) : 0;
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const params = await searchParams;
  const q = (params.q || "").trim().slice(0, 100);
  const status = oneOf(params.estado || "any", ["any", ...STATUSES] as const, "any");
  const outOfStock = params.existencias === "agotado";
  const page = Math.max(1, Number(params.pagina) || 1);

  let result: Paginated<WcAdminProduct> | null = null;
  let stats: Awaited<ReturnType<typeof productStats>> | null = null;
  let error: string | null = null;
  if (isWooAdminConfigured()) {
    try {
      [result, stats] = await Promise.all([listProducts({ page, search: q, status, stockStatus: outOfStock ? "outofstock" : undefined }), productStats().catch(() => null)]);
    } catch (e) {
      error = e instanceof AdminApiError ? e.message : "No se pudieron cargar los productos.";
    }
  }

  const href = (next: { estado?: string; existencias?: string; pagina?: number; q?: string }) => {
    const sp = new URLSearchParams();
    const query = next.q ?? q;
    if (query) sp.set("q", query);
    if (next.estado && next.estado !== "any") sp.set("estado", next.estado);
    if (next.existencias) sp.set("existencias", next.existencias);
    if (next.pagina && next.pagina > 1) sp.set("pagina", String(next.pagina));
    const s = sp.toString();
    return `/admin/productos${s ? `?${s}` : ""}`;
  };
  const current = { estado: status, existencias: outOfStock ? "agotado" : undefined };

  const cards = stats
    ? [
        { label: "Todos", value: stats.all, Icon: Package, tone: "bg-primary-soft text-primary-strong", ring: "ring-primary-strong", to: { estado: "any" }, active: status === "any" && !outOfStock },
        { label: "Publicados", value: stats.published, Icon: CircleCheck, tone: "bg-success/10 text-success", ring: "ring-success", to: { estado: "publish" }, active: status === "publish" && !outOfStock },
        { label: "Borradores", value: stats.drafts, Icon: FilePen, tone: "bg-accent-soft text-accent-text", ring: "ring-accent", to: { estado: "draft" }, active: status === "draft" && !outOfStock },
        { label: "Agotados", value: stats.outOfStock, Icon: PackageX, tone: "bg-promo-soft text-promo", ring: "ring-promo", to: { estado: "any", existencias: "agotado" }, active: outOfStock },
      ]
    : [];

  return (
    <>
      {/* Encabezado con acento de marca */}
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-navy px-5 py-6 text-white sm:px-8">
        <span aria-hidden className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-primary/30" />
        <span aria-hidden className="pointer-events-none absolute -bottom-20 right-32 size-40 rounded-full bg-accent/20" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-accent">Catálogo</p>
            <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Productos</h1>
            <p className="mt-1 text-sm text-white/75">Edita precios, existencias, fotos y categorías. Los cambios se guardan en WooCommerce.</p>
          </div>
          <Link href="/admin/productos/nuevo" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-bold text-accent-foreground transition-colors hover:bg-accent-strong">
            <Plus aria-hidden className="size-4" /> Nuevo producto
          </Link>
        </div>
      </div>

      <div className="grid gap-5">
        {params.guardado && <Alert tone="success">Producto guardado.</Alert>}
        {params.eliminado && <Alert tone="success">Producto enviado a la papelera. Puedes restaurarlo desde WooCommerce.</Alert>}
        {error && <Alert>{error}</Alert>}

        {cards.length > 0 && (
          <nav aria-label="Resumen y filtros rápidos" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cards.map(({ label, value, Icon, tone, ring, to, active }) => (
              <Link
                key={label}
                href={href({ ...to, q: "" })}
                aria-current={active ? "true" : undefined}
                className={`flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-card transition-shadow hover:shadow-card-hover ${active ? `ring-2 ${ring}` : ""}`}
              >
                <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full ${tone}`}>
                  <Icon className="size-5" />
                </span>
                <span>
                  <span className="block text-2xl font-black leading-none tabular-nums">{value}</span>
                  <span className="text-sm text-muted">{label}</span>
                </span>
              </Link>
            ))}
          </nav>
        )}

        <form role="search" action="/admin/productos" className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-card sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="q" className="sr-only">Buscar productos</label>
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input id="q" name="q" type="search" defaultValue={q} placeholder="Buscar por nombre o SKU" className="block min-h-11 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm focus:border-primary focus:bg-card" />
          </div>
          <label htmlFor="estado" className="sr-only">Estado</label>
          <select id="estado" name="estado" defaultValue={status} className="min-h-11 rounded-lg border border-border bg-background px-3 text-sm sm:w-52">
            <option value="any">Todos los estados</option>
            {STATUSES.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
          </select>
          {outOfStock && <input type="hidden" name="existencias" value="agotado" />}
          <button type="submit" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-primary-strong px-5 text-sm font-semibold text-white hover:bg-navy">Filtrar</button>
        </form>

        {result && (result.items.length ? (
          <ul className="grid gap-3">
            {result.items.map((p) => {
              const off = discount(p);
              const stock = stockTone(p);
              return (
                <li key={p.id} className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-card transition-shadow hover:shadow-card-hover sm:gap-4 sm:p-4">
                  <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-image-well sm:size-20">
                    {p.images[0] ? (
                      <img src={p.images[0].src} alt="" width={80} height={80} loading="lazy" className="size-full object-contain p-1" />
                    ) : (
                      <ImageOff aria-hidden className="size-6 text-strike" />
                    )}
                    {off > 0 && <span className="absolute left-1 top-1 rounded-full bg-accent px-1.5 text-[10px] font-bold leading-4 text-accent-foreground">−{off}%</span>}
                  </div>

                  <div className="min-w-0 flex-1">
                    <button type="button" data-edit-product={p.id} data-edit-name={p.name} className="line-clamp-2 text-left font-semibold text-foreground hover:text-primary-strong hover:underline">
                      {p.name || "(sin nombre)"}
                    </button>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {p.sku ? `SKU ${p.sku}` : "Sin SKU"}
                      {p.type !== "simple" && ` · ${p.type === "variable" ? "Con variaciones" : p.type}`}
                      {p.categories[0] && ` · ${p.categories[0].name}`}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 font-semibold ${statusTone[p.status] ?? "bg-surface text-muted"}`}>{statusLabel[p.status] ?? p.status}</span>
                      <span className={`inline-flex items-center gap-1.5 font-medium ${stock.text}`}>
                        <span aria-hidden className={`size-2 rounded-full ${stock.dot}`} />
                        {stockLabel(p)}
                      </span>
                    </div>
                  </div>

                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="text-lg font-black tabular-nums">{formatDecimalMoney(p.price)}</p>
                    {off > 0 && <p className="text-xs text-strike line-through">{formatDecimalMoney(p.regular_price)}</p>}
                  </div>

                  <button
                    type="button"
                    data-edit-product={p.id}
                    data-edit-name={p.name}
                    aria-label={`Editar ${p.name}`}
                    className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-primary-soft px-3 text-sm font-semibold text-primary-strong transition-colors hover:bg-primary-strong hover:text-white sm:px-4"
                  >
                    <Pencil aria-hidden className="size-4" />
                    <span className="hidden sm:inline">Editar</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
            <Package aria-hidden className="mx-auto size-10 text-primary" />
            <p className="mt-3 font-semibold">{q || status !== "any" || outOfStock ? "Ningún producto coincide con el filtro" : "Aún no hay productos"}</p>
            <p className="mt-1 text-sm text-muted">{q || status !== "any" || outOfStock ? "Prueba con otra búsqueda." : "Crea el primero para que aparezca en la tienda."}</p>
          </div>
        ))}

        {result && result.totalPages > 1 && (
          <nav aria-label="Paginación" className="flex items-center justify-between text-sm">
            {page > 1 ? <Link href={href({ ...current, pagina: page - 1 })} className="rounded-lg border border-border bg-card px-4 py-2 font-medium hover:bg-primary-soft hover:text-primary-strong">← Anterior</Link> : <span />}
            <span className="text-muted">Página {page} de {result.totalPages}</span>
            {page < result.totalPages ? <Link href={href({ ...current, pagina: page + 1 })} className="rounded-lg border border-border bg-card px-4 py-2 font-medium hover:bg-primary-soft hover:text-primary-strong">Siguiente →</Link> : <span />}
          </nav>
        )}
      </div>

      <ProductEditDialog />
    </>
  );
}

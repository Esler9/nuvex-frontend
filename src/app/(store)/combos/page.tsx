import type { Metadata } from "next";
import Link from "next/link";
import { PageTransition } from "@/components/page-transition";
import { ProductCard } from "@/components/product-card";
import { getLiveComboProducts } from "@/lib/server/combos";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Combos",
  description: "Combos de accesorios para tu celular a precio especial: protector, cargador y más en un solo paquete.",
  alternates: { canonical: "/combos" },
};

/** Se regenera cada hora para respetar las fechas de inicio y fin; el panel la actualiza al guardar. */
export const revalidate = 3600;

export default async function CombosPage() {
  const combos = await getLiveComboProducts();
  return (
    <PageTransition>
      <section aria-labelledby="combos-titulo" className="container-shell py-8 sm:py-12">
        <h1 id="combos-titulo" className="text-2xl font-black tracking-tight sm:text-3xl">
          Combos
        </h1>
        <p className="mt-1 text-muted">Lleva varios accesorios juntos y paga menos que por separado.</p>
        {combos.length ? (
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {combos.map((combo) => (
              <li key={combo.id}>
                <ProductCard product={combo} variant={siteConfig.combosSection.cardVariant} headingLevel={2} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-xl bg-card p-8 text-center">
            <p className="font-semibold">Por ahora no hay combos disponibles</p>
            <p className="mt-1 text-sm text-muted">Vuelve pronto o mira todos nuestros productos.</p>
            <Link href="/productos" className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-primary px-5 text-sm font-semibold text-primary-strong hover:bg-primary-soft">
              Ver productos
            </Link>
          </div>
        )}
      </section>
    </PageTransition>
  );
}

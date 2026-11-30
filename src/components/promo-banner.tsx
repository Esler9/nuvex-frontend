import Link from "next/link";
import { ArrowRight, BatteryCharging, Smartphone, Truck } from "lucide-react";
import type { PromoBanner as PromoBannerData } from "@/types/content";

const icons = { smartphone: Smartphone, charger: BatteryCharging, truck: Truck };

/** Banner publicitario rectangular entre las categorías del inicio. */
export function PromoBanner({ banner }: { banner: PromoBannerData }) {
  const Icon = icons[banner.icon];
  return (
    <aside
      aria-label={banner.eyebrow}
      className="relative overflow-hidden rounded-xl bg-gradient-to-br from-promo to-promo-strong px-6 py-8 text-white sm:px-12 sm:py-10"
    >
      {/* Círculos decorativos con el azul de marca */}
      <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-primary/25" />
      <span aria-hidden className="pointer-events-none absolute -bottom-24 right-32 size-48 rounded-full bg-white/5" />

      <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <div>
          <p className="inline-flex rounded-full bg-promo-soft px-3 py-1 text-xs font-bold uppercase tracking-[.2em] text-promo-strong">
            {banner.eyebrow}
          </p>
          <p className="mt-4 text-2xl font-black leading-tight tracking-[-.03em] sm:text-4xl">{banner.title}</p>
          <p className="mt-2 max-w-xl text-white/85 sm:text-lg">{banner.text}</p>
          <Link
            href={banner.cta.href}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-white px-6 font-bold text-promo-strong transition-colors hover:bg-navy hover:text-white focus-visible:outline-white"
          >
            {banner.cta.label}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <div className="hidden md:block">
          {banner.image ? (
            <img src={banner.image.src} alt={banner.image.alt} width={200} height={200} loading="lazy" className="size-48 rounded-xl object-cover" />
          ) : (
            <div aria-hidden className="grid size-44 place-items-center rounded-full bg-white/10 ring-1 ring-white/20">
              <Icon className="size-20 text-white" strokeWidth={1.25} />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

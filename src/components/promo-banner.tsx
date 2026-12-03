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
      className="relative overflow-hidden rounded-xl bg-accent px-6 py-8 text-accent-foreground sm:px-12 sm:py-10"
    >
      {/* Círculos decorativos suaves sobre el naranja */}
      <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-white/15" />
      <span aria-hidden className="pointer-events-none absolute -bottom-24 right-32 size-48 rounded-full bg-white/10" />

      <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <div>
          <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-[.2em] text-accent-text">
            {banner.eyebrow}
          </p>
          <p className="mt-4 text-2xl font-black leading-tight tracking-[-.03em] sm:text-4xl">{banner.title}</p>
          <p className="mt-2 max-w-xl text-accent-foreground/85 sm:text-lg">{banner.text}</p>
          <Link
            href={banner.cta.href}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-foreground px-6 font-bold text-white transition-colors hover:bg-navy focus-visible:outline-foreground"
          >
            {banner.cta.label}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <div className="hidden md:block">
          {banner.image ? (
            <img src={banner.image.src} alt={banner.image.alt} width={200} height={200} loading="lazy" className="size-48 rounded-xl object-cover" />
          ) : (
            <div aria-hidden className="grid size-44 place-items-center rounded-full bg-white/25 ring-1 ring-white/40">
              <Icon className="size-20 text-accent-foreground" strokeWidth={1.25} />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

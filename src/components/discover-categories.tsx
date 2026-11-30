"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Cable, ChevronDown, Headphones, MemoryStick, Mic, PlugZap, ShieldCheck, Sparkles, TabletSmartphone, Usb } from "lucide-react";
import type { DiscoverCategory } from "@/types/content";

const icons = {
  usb: Usb,
  otg: Cable,
  glass: ShieldCheck,
  mic: Mic,
  ram: MemoryStick,
  headphones: Headphones,
  charger: PlugZap,
  stand: TabletSmartphone,
};

type Props = { title: string; subtitle: string; categories: DiscoverCategory[] };

/** Botón llamativo que despliega categorías extra en círculos con su imagen. */
export function DiscoverCategories({ title, subtitle, categories }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <section
      aria-label={title}
      className="relative overflow-hidden rounded-xl border border-accent/20 bg-gradient-to-br from-card via-card to-accent-soft p-4 shadow-card sm:p-6"
    >
      {/* Decoración: círculos naranjas suaves y un punto rojo */}
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-14 size-40 rounded-full bg-accent/15" />
      <span aria-hidden className="pointer-events-none absolute -bottom-10 right-40 size-24 rounded-full bg-accent/10" />
      <span aria-hidden className="pointer-events-none absolute right-28 top-4 size-2 rounded-full bg-promo" />

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="group relative flex w-full items-center gap-3 text-left sm:gap-4"
      >
        <span className="relative grid size-12 shrink-0 place-items-center sm:size-14">
          <span aria-hidden className="discover-pulse absolute inset-0 rounded-full bg-accent/40" />
          <span className="relative grid size-full place-items-center rounded-full bg-gradient-to-br from-accent to-accent-strong text-white shadow-card transition-transform motion-safe:group-hover:rotate-12">
            <Sparkles aria-hidden className="size-6" />
          </span>
          <span aria-hidden className="absolute -right-0.5 -top-0.5 size-3.5 rounded-full border-2 border-card bg-promo" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-black tracking-tight sm:text-xl">{title}</span>
            {categories.length > 0 && (
              <span className="rounded-full bg-promo-soft px-2 py-0.5 text-xs font-bold text-promo">
                {categories.length} categorías
              </span>
            )}
          </span>
          <span className="block text-sm text-muted">{subtitle}</span>
        </span>
        <span className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg bg-accent px-3 text-sm font-bold text-accent-foreground shadow-card transition-colors group-hover:bg-accent-strong sm:px-4">
          <span className="hidden sm:inline">{open ? "Ocultar" : "Ver categorías"}</span>
          <ChevronDown aria-hidden className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      <div id={panelId} hidden={!open} className="relative">
        <ul className="mt-6 grid grid-cols-4 gap-x-2 gap-y-5 border-t border-accent/15 pt-6 sm:grid-cols-6 lg:grid-cols-8">
          {categories.map((c) => {
            const Icon = icons[c.icon];
            return (
              <li key={c.slug} className="discover-item">
                <Link href={`/productos?categoria=${encodeURIComponent(c.slug)}`} className="group flex flex-col items-center gap-2 rounded-lg text-center">
                  <span className="grid size-16 place-items-center overflow-hidden rounded-full border-2 border-card bg-accent-soft shadow-card ring-2 ring-accent/25 transition-all group-hover:-translate-y-0.5 group-hover:bg-card group-hover:ring-accent sm:size-20">
                    {c.image ? (
                      <img src={c.image.src} alt="" width={80} height={80} loading="lazy" decoding="async" className="size-full object-cover" />
                    ) : (
                      <Icon aria-hidden className="size-7 text-accent-strong transition-colors group-hover:text-promo sm:size-8" strokeWidth={1.5} />
                    )}
                  </span>
                  <span className="text-xs font-medium leading-tight text-foreground group-hover:text-accent-text sm:text-sm">{c.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

import Link from "next/link";
import type { CSSProperties } from "react";
import { Gift, Sparkles } from "lucide-react";

export type GiftBannerData = {
  eyebrow: string;
  title: string;
  /** Segunda parte del título, resaltada en amarillo. */
  highlight: string;
  text: string;
  cta: { label: string; href: string };
};

/* Confeti: destino (dx, dy), giro, color y forma de cada papelito. */
const confetti: Array<{ dx: number; dy: number; rot: number; color: string; round?: boolean }> = [
  { dx: -70, dy: -90, rot: 260, color: "var(--gift-yellow)" },
  { dx: -40, dy: -120, rot: -200, color: "#ffffff" },
  { dx: -10, dy: -135, rot: 300, color: "var(--gift-orange)", round: true },
  { dx: 25, dy: -125, rot: -260, color: "var(--gift-yellow)", round: true },
  { dx: 55, dy: -105, rot: 220, color: "#ffffff" },
  { dx: 80, dy: -75, rot: -300, color: "var(--gift-green)" },
  { dx: -90, dy: -55, rot: 180, color: "var(--gift-blue)", round: true },
  { dx: 95, dy: -40, rot: 240, color: "var(--gift-yellow)" },
  { dx: -55, dy: -30, rot: -160, color: "var(--gift-orange)" },
  { dx: 45, dy: -150, rot: 320, color: "#ffffff", round: true },
];

const sparks = [
  { left: "6%", top: "28%", size: "text-lg" },
  { left: "84%", top: "18%", size: "text-xl" },
  { left: "90%", top: "58%", size: "text-sm" },
];

/** Caja de regalo animada (solo CSS): se abre, sale confeti y se asoman un protector y un cargador. */
function GiftBox() {
  return (
    <div aria-hidden className="gift-stage relative h-[210px] w-[200px] shrink-0">
      {sparks.map((s, i) => (
        <span key={i} className={`gift-spark absolute ${s.size} text-gift-yellow`} style={{ left: s.left, top: s.top, animationDelay: `${i * 0.12}s` }}>
          ✦
        </span>
      ))}
      {confetti.map((c, i) => (
        <span
          key={i}
          className={`gift-confetti absolute left-[96px] top-[100px] ${c.round ? "size-2 rounded-full" : "h-3 w-1.5 rounded-[2px]"}`}
          style={{ background: c.color, "--dx": `${c.dx}px`, "--dy": `${c.dy}px`, "--rot": `${c.rot}deg` } as CSSProperties}
        />
      ))}

      <div className="gift-jump absolute inset-0">
        {/* Protector negro con módulo de cámara */}
        <div className="gift-phone absolute bottom-[80px] left-[62px] h-[86px] w-[46px] rounded-[10px] bg-gift-phone shadow-md">
          <div className="absolute left-1.5 top-1.5 grid size-[22px] grid-cols-2 place-items-center rounded-md bg-[#6b7280] p-0.5">
            <span className="size-2 rounded-full bg-gift-phone" />
            <span className="size-2 rounded-full bg-gift-phone" />
            <span className="size-2 rounded-full bg-gift-phone" />
          </div>
        </div>
        {/* Cargador tipo cubo con dos patitas */}
        <div className="gift-charger absolute bottom-[80px] left-[106px] size-[38px] rounded-lg bg-white shadow-md">
          <span className="absolute -top-2.5 left-[10px] h-3 w-1 rounded-sm bg-[#9ca3af]" />
          <span className="absolute -top-2.5 right-[10px] h-3 w-1 rounded-sm bg-[#9ca3af]" />
          <span className="absolute bottom-2 right-2 size-1.5 rounded-full bg-gift-green" />
        </div>

        {/* Cuerpo de la caja con su listón */}
        <div className="absolute bottom-0 left-[30px] h-[100px] w-[140px] rounded-b-md bg-gift-orange shadow-lg">
          <span className="absolute inset-y-0 left-1/2 w-4 -translate-x-1/2 bg-white" />
        </div>
        {/* Tapa con listón y moño */}
        <div className="gift-lid absolute bottom-[96px] left-[22px] h-7 w-[156px] rounded-md bg-accent-strong shadow-md">
          <span className="absolute inset-y-0 left-1/2 w-4 -translate-x-1/2 bg-white" />
          <span className="absolute -top-[17px] left-[52px] h-5 w-7 -rotate-[25deg] rounded-full border-[5px] border-white" />
          <span className="absolute -top-[17px] right-[52px] h-5 w-7 rotate-[25deg] rounded-full border-[5px] border-white" />
          <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-white" />
        </div>
      </div>
    </div>
  );
}

/** Banner de servicio de regalo con la caja animada. */
export function GiftBanner({ banner }: { banner: GiftBannerData }) {
  return (
    <aside aria-label={banner.eyebrow} className="relative overflow-hidden rounded-xl bg-promo px-6 py-8 text-white sm:px-10 sm:py-10">
      {/* Círculo naranja decorativo detrás de la caja */}
      <span aria-hidden className="pointer-events-none absolute -bottom-24 -right-20 size-80 rounded-full bg-accent sm:-right-10 sm:size-96" />

      <div className="relative flex flex-col items-center gap-6 md:flex-row md:justify-between">
        <div className="w-full max-w-lg">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-[.16em] text-promo">
            <Sparkles aria-hidden className="size-3.5" />
            {banner.eyebrow}
          </p>
          <p className="mt-4 text-2xl font-black leading-tight tracking-[-.02em] sm:text-4xl">
            {banner.title} <span className="block text-gift-yellow">{banner.highlight}</span>
          </p>
          <p className="mt-3 max-w-md text-sm text-white/90 sm:text-base">{banner.text}</p>
          <Link
            href={banner.cta.href}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-white px-6 font-bold text-promo transition-colors hover:bg-promo-soft focus-visible:outline-white"
          >
            <Gift aria-hidden className="size-4" />
            {banner.cta.label}
          </Link>
        </div>
        <GiftBox />
      </div>
    </aside>
  );
}

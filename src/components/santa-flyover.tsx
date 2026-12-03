"use client";

import { useSyncExternalStore } from "react";
import { todayInGuatemala } from "@/lib/seasons";

type Props = { from: string; to: string };

const noop = () => () => {};
/** Contorno fino del color de la franja para separar las figuras blancas. */
const cut = "var(--color-announcement)";

/** ¿Hoy (Guatemala) está entre "MM-DD" y "MM-DD"? Se calcula en el navegador para no quedar desfasado en páginas estáticas. */
function useInSeason(from: string, to: string) {
  return useSyncExternalStore(
    noop,
    () => {
      const md = todayInGuatemala().slice(5);
      return from <= to ? md >= from && md <= to : md >= from || md <= to;
    },
    () => false,
  );
}

/** Santa en su trineo con tres renos cruzando la franja superior. Dibujo en blanco, decorativo. */
export function SantaFlyover({ from, to }: Props) {
  if (!useInSeason(from, to)) return null;
  return (
    <div aria-hidden className="santa-fly pointer-events-none absolute left-0 top-1/2 -mt-[13px] h-[26px]">
      <svg viewBox="0 0 222 48" className="santa-bob h-full w-auto text-announcement-foreground" fill="currentColor">
        {/* Estela de destellos */}
        <circle cx="2" cy="30" r="1" opacity=".5" />
        <circle cx="8" cy="24" r="1.3" opacity=".7" />
        <circle cx="5" cy="36" r=".8" opacity=".4" />

        {/* Trineo */}
        <g transform="translate(10 0)">
          {/* Costal de regalos */}
          <circle cx="13" cy="22" r="7.5" stroke={cut} strokeWidth="1.2" />
          <path d="m11 14.5 2-3 2 3Z" />
          <path d="M5 25 9 37q2 2 6 2h37q6 0 8-6l2-8-11 2-6 5H14l-2-7Z" stroke={cut} strokeWidth="1.2" />
          <path d="M3 40q-2 4 4 4h51q6 0 6-6M18 39v5M46 39v5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          {/* Santa: cuerpo, cabeza y gorro que cae hacia atrás con su pompón */}
          <path d="M27 33q-2-11 5-14 7-1 10 5l1 9Z" stroke={cut} strokeWidth="1.2" />
          <circle cx="35.5" cy="15" r="4" stroke={cut} strokeWidth="1.2" />
          <path d="M31 13.5q1-4 5-4.5 3 0 4 3Zm1-1q-5-3-8 0" stroke={cut} strokeWidth="1" />
          <circle cx="23.5" cy="13" r="2" />
          <path d="m40 23 8-3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          {/* Riendas */}
          <path d="M57 20q34 4 75-2h62" fill="none" stroke="currentColor" strokeWidth=".9" />
        </g>

        {/* Tres renos al galope */}
        {[
          [104, 2],
          [144, 0],
          [184, -1],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <ellipse cx="14" cy="17" rx="11" ry="5.5" />
            <path d="M20 14q4-2 6-7l4-1 3 2-4 2q-2 4-5 8Z" />
            <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
              <path d="m27 7-2-5m0 0-2-1m2 1 2-2m3 7 1-5m0 0 2-1" strokeWidth="1.3" />
              <path d="m22 20 4 4 4-1m-10-1 2 5M6 20l-4 4m6-3-4 6H1M3 15 0 13" strokeWidth="1.8" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { todayInGuatemala } from "@/lib/seasons";

type Props = { from: string; to: string; phrases: string[] };
type Trail = { id: number; x: number; text: string };

/** Cada cuánto se revisa la posición de Santa y cuánto dura cada frase (igual que @keyframes santa-trail). */
const TICK_MS = 100;
const TRAIL_MS = 2600;
/** Separación entre frases y ancho aproximado de cada una. */
const GAP = 150;
const PHRASE_W = 110;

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

/**
 * Santa en su trineo con tres renos cruzando la franja superior. Dibujo en blanco, decorativo.
 * Detrás va dejando frases ("¡Feliz Navidad!") que se desvanecen, sin tapar el texto principal.
 */
export function SantaFlyover({ from, to, phrases }: Props) {
  const inSeason = useInSeason(from, to);
  const santaRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);
  const [trail, setTrail] = useState<Trail[]>([]);

  /*
   * Revisa la posición real de Santa en pantalla y, cada vez que la parte trasera del trineo pasa
   * un punto, deja ahí una frase. Así queda sincronizado aunque cambie la animación o la pantalla.
   */
  useEffect(() => {
    if (!inSeason || !phrases.length) return;
    const timers = new Set<number>();
    let lastLeft = Infinity;
    let points: number[] = [];
    let n = 0;

    /** Puntos de la franja donde se dejan frases, sin tapar el texto que rota. */
    function planPoints(bar: HTMLElement) {
      const barRect = bar.getBoundingClientRect();
      // El párrafo ocupa todo el ancho: se mide solo lo visible (ícono y frase).
      const parts = [...(bar.querySelector("[data-announcement-text]")?.children ?? [])].map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0);
      // Margen extra: los mensajes rotan y algunos son más largos que el actual.
      const blockFrom = parts.length ? Math.min(...parts.map((r) => r.left)) - barRect.left - PHRASE_W / 2 - 60 : Infinity;
      const blockTo = parts.length ? Math.max(...parts.map((r) => r.right)) - barRect.left + PHRASE_W / 2 + 60 : -Infinity;
      const list: number[] = [];
      for (let x = PHRASE_W / 2 + 8; x < barRect.width - PHRASE_W / 2; x += GAP) if (x <= blockFrom || x >= blockTo) list.push(x);
      return list;
    }

    const interval = window.setInterval(() => {
      const santa = santaRef.current;
      const bar = santa?.parentElement;
      if (!santa || !bar || document.hidden) return;
      const left = santa.getBoundingClientRect().left - bar.getBoundingClientRect().left;
      if (left < lastLeft - 50) points = planPoints(bar); // Empezó un vuelo nuevo.
      lastLeft = left;
      while (points.length && left > points[0] + PHRASE_W / 2) {
        const x = points.shift()!;
        const id = nextId.current++;
        const text = phrases[n++ % phrases.length];
        setTrail((list) => [...list, { id, x, text }]);
        const t = window.setTimeout(() => {
          timers.delete(t);
          setTrail((list) => list.filter((i) => i.id !== id));
        }, TRAIL_MS);
        timers.add(t);
      }
    }, TICK_MS);

    return () => {
      window.clearInterval(interval);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [inSeason, phrases]);

  if (!inSeason) return null;
  return (
    <>
      {trail.map((item) => (
        <span
          key={item.id}
          aria-hidden
          className="santa-trail pointer-events-none absolute top-1/2 whitespace-nowrap text-[11px] font-semibold italic text-announcement-foreground sm:text-xs"
          style={{ left: item.x }}
        >
          {item.text}
        </span>
      ))}
    <div
      ref={santaRef}
      aria-hidden
      className="santa-fly pointer-events-none absolute left-0 top-1/2 -mt-[13px] h-[26px]"
    >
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
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ShoppingCart, Truck } from "lucide-react";

type Message = { full: string; short: string; icon?: "truck" | "cart" };

const icons = { truck: Truck, cart: ShoppingCart };

/** Rota los mensajes de la franja superior cada `interval` ms. Se pausa al pasar el mouse. */
export function AnnouncementRotator({ messages, interval = 3000 }: { messages: Message[]; interval?: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || messages.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % messages.length), interval);
    return () => window.clearInterval(id);
  }, [paused, messages.length, interval]);

  const current = messages[index];
  if (!current) return null;
  const Icon = current.icon ? icons[current.icon] : null;

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {/* Los lectores de pantalla leen todos los mensajes una vez, sin anuncios repetidos. */}
      <ul className="sr-only">
        {messages.map((m) => (
          <li key={m.full}>{m.full}</li>
        ))}
      </ul>
      {/* key fuerza a montar de nuevo el mensaje para repetir la animación de entrada. */}
      <p key={index} aria-hidden data-announcement-text className="announce-in flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap">
        {Icon && <Icon className="announce-ride size-4 shrink-0" strokeWidth={2.25} />}
        {/* Siempre en una línea: debajo de 420px se usa la versión corta. */}
        <span className="hidden min-w-0 truncate min-[420px]:inline">{current.full}</span>
        <span className="min-w-0 truncate min-[420px]:hidden">{current.short}</span>
      </p>
    </div>
  );
}

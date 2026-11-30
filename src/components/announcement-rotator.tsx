"use client";

import { useEffect, useState } from "react";

type Message = { full: string; short: string };

/** Rota los mensajes de la franja superior cada `interval` ms. Se pausa al pasar el mouse o enfocar. */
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

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {/* Los lectores de pantalla leen todos los mensajes una vez, sin anuncios repetidos. */}
      <ul className="sr-only">
        {messages.map((m) => (
          <li key={m.full}>{m.full}</li>
        ))}
      </ul>
      {/* key fuerza a montar de nuevo el mensaje para repetir la animación de entrada. */}
      <p key={index} aria-hidden className="announce-in overflow-hidden text-ellipsis whitespace-nowrap">
        {/* Siempre en una línea: debajo de 420px se usa la versión corta. */}
        <span className="hidden min-[420px]:inline">{current.full}</span>
        <span className="min-[420px]:hidden">{current.short}</span>
      </p>
    </div>
  );
}

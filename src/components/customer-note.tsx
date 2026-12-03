import { Heart } from "lucide-react";

/** Mensaje de agradecimiento al cliente al final del inicio. */
export function CustomerNote({ text }: { text: string }) {
  return (
    <aside aria-label="Mensaje para nuestros clientes" className="container-shell pb-4">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-3 rounded-xl bg-card px-6 py-6 text-center shadow-card sm:px-10">
        <Heart aria-hidden className="size-7 text-accent" strokeWidth={1.75} />
        <p className="text-base font-semibold text-foreground sm:text-lg">{text}</p>
      </div>
    </aside>
  );
}

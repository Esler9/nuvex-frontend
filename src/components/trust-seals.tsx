import { Headset, Lock, ShieldCheck, Truck } from "lucide-react";

const seals = [
  { label: "Productos garantizados", Icon: ShieldCheck },
  { label: "Pago seguro", Icon: Lock },
  { label: "Envíos a todo el país", Icon: Truck },
  { label: "Atención personalizada", Icon: Headset },
];

/** Sellos de confianza justo arriba del footer, en todas las páginas de la tienda. */
export function TrustSeals() {
  return (
    <section aria-label="Por qué comprar con nosotros" className="mt-16 bg-background">
      <ul className="container-shell grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {seals.map(({ label, Icon }) => (
          <li key={label} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 sm:p-4">
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-accent">
              <Icon className="size-4 text-foreground" strokeWidth={2} />
            </span>
            <span className="text-sm font-semibold leading-tight text-foreground">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

import { WhatsAppIcon } from "@/components/icons/brand-icons";
import { whatsappLink } from "@/lib/site-config";

/**
 * Botón flotante de WhatsApp abajo a la derecha. Se oculta en la página de producto, que ya tiene
 * sus propios botones de WhatsApp (ver .wa-float en globals.css). Sin número configurado no se muestra.
 */
export function WhatsAppFloat() {
  const href = whatsappLink("Hola, quiero información sobre sus productos.");
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp (se abre en una pestaña nueva)"
      className="wa-float group fixed right-4 z-30 flex items-center gap-2 rounded-full bg-whatsapp p-3.5 text-white shadow-card-hover transition-transform hover:scale-105 sm:right-6"
    >
      <WhatsAppIcon aria-hidden className="size-7" />
      {/* En computadora se despliega un texto al pasar el mouse o enfocar. */}
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-[max-width] duration-300 group-hover:max-w-40 group-focus-visible:max-w-40 sm:inline">
        <span className="pr-2">¿Te ayudamos?</span>
      </span>
    </a>
  );
}

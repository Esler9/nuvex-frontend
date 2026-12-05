import type { CardVariant, DiscoverCategory, FeaturedTile, HeroSlide, PromoBanner } from "@/types/content";

/**
 * Ajustes editables de la tienda. Los textos marcados como "ejemplo" son
 * placeholders: reemplázalos por los datos reales antes de publicar.
 */
const FREE_SHIPPING_THRESHOLD = 35000;

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_STORE_NAME || "Nuvex",
  /** Palabra que acompaña al nombre en el logo de texto ("NUVEX Store"). Déjala vacía para ocultarla. */
  logoSuffix: "Store",
  /** Monto para envío gratis en centavos (Q350.00). Debe coincidir con la regla de envío en WooCommerce. */
  freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  /**
   * Santa con sus renos cruzando la franja superior entre estas fechas ("MM-DD", hora de Guatemala).
   * Detrás va dejando las frases de `phrases`, que se desvanecen (se usan en orden y se repiten).
   */
  santaFlyover: { enabled: true, from: "12-01", to: "12-25", phrases: ["¡Feliz Navidad!"] },
  /**
   * Barra superior: los mensajes rotan cada 3 segundos. `short` se muestra en pantallas muy
   * angostas para que quepa en una sola línea. `icon` (opcional) muestra un ícono animado.
   */
  announcements: [
    { full: "Tienda en preparación · Muy pronto podrás comprar en línea", short: "Tienda en preparación · Muy pronto" },
    { full: `Envío gratis en tu compra a partir de Q${FREE_SHIPPING_THRESHOLD / 100}`, short: `Envío gratis desde Q${FREE_SHIPPING_THRESHOLD / 100}`, icon: "truck" },
    { full: "Compra ahorita y te lo enviamos mañana", short: "Compra ahorita, te lo enviamos mañana", icon: "cart" },
  ] satisfies Array<{ full: string; short: string; icon?: "truck" | "cart" }>,
  /** Solo dígitos con código de país, p. ej. 50212345678. */
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, ""),
  address: "Barrio El Paraíso, El Chal, Petén",
  social: {
    facebook: "https://www.facebook.com/",
    instagram: "https://www.instagram.com/",
    tiktok: "https://www.tiktok.com/",
  },
  /** Categorías del menú lateral. El slug debe existir en WooCommerce. */
  menuCategories: [
    { label: "Accesorios iPhone", slug: "accesorios-iphone" },
    { label: "Accesorios Samsung", slug: "accesorios-samsung" },
    { label: "Adaptadores", slug: "adaptadores" },
    { label: "Memorias y más", slug: "memorias" },
  ],
  /**
   * Tiras de productos de la página de inicio, en orden.
   * cardVariant es el estilo por defecto; se puede cambiar desde WooCommerce
   * escribiendo "tarjeta: 1" o "tarjeta: 2" en la descripción de la categoría.
   */
  homeSections: [
    { title: "Accesorios iPhone", slug: "accesorios-iphone", cardVariant: 2 },
    { title: "Accesorios Samsung", slug: "accesorios-samsung", cardVariant: 2 },
    { title: "Adaptadores, memorias y más", slug: "adaptadores-memorias", cardVariant: 1 },
  ] satisfies Array<{ title: string; slug: string; cardVariant: CardVariant }>,
  /**
   * Banner publicitario entre las categorías del inicio. Aparece después de la sección cuyo slug
   * indica `afterSection`. Pon enabled: false para ocultarlo. No anuncies descuentos que no existan
   * en WooCommerce.
   */
  /**
   * Cuadrícula publicitaria de 3 productos (1 grande + 2 apilados) entre las categorías del inicio.
   * El primero es el grande. Aparece después de la sección cuyo slug indica `afterSection`.
   * Si un producto no existe se omite; precio y existencia salen de WooCommerce.
   */
  featuredGrid: {
    enabled: true,
    afterSection: "accesorios-iphone",
    tiles: [
      { slug: "protector-acrilico-color-negro", eyebrow: "Destacado", title: "Protector acrílico", tagline: "Protección con estilo, en cuatro colores." },
      { slug: "cargador-20w-original-apple", eyebrow: "Original Apple", title: "Cargador 20W", tagline: "Carga rápida para tu iPhone." },
      { slug: "memoria-usb-kingston-datatraveler-exodia-64gb-usb-3-2", eyebrow: "Original Kingston", title: "Memoria USB Exodia", tagline: "Tus archivos siempre contigo." },
    ] satisfies FeaturedTile[],
  },
  /** Tira de combos del inicio (se crean en /admin/combos). Sin combos vigentes no se muestra. */
  combosSection: { enabled: true, title: "Combos", afterSection: "accesorios-samsung", cardVariant: 2 as CardVariant },
  /** Mensaje con corazón al final del inicio. Pon enabled: false para ocultarlo. */
  /**
   * Banner "Servicio de regalo" con caja animada, después de la sección cuyo slug indica `afterSection`.
   * Anuncia un servicio con precio: actívalo solo cuando la envoltura se pueda pedir de verdad.
   */
  giftBanner: {
    enabled: true,
    afterSection: "adaptadores-memorias",
    eyebrow: "Servicio de regalo",
    title: "¿Es para regalo?",
    highlight: "¡Nosotros lo envolvemos!",
    text: "Empaque, moño y tarjeta con tu mensaje. Listo para sorprender por solo +Q15.",
    cta: { label: "Elegir un regalo", href: "/productos" },
  },
  customerNote: { enabled: true, text: "Para nosotros, la persona más importante eres tú, nuestro cliente favorito." },
  midBanner: {
    enabled: true,
    afterSection: "accesorios-samsung",
    eyebrow: "Promoción",
    title: `Envío gratis desde Q${FREE_SHIPPING_THRESHOLD / 100}`,
    text: "Arma tu combo de protector, funda y cargador y recíbelo sin costo de envío.",
    cta: { label: "Ver productos", href: "/productos" },
    icon: "truck",
  } satisfies PromoBanner & { enabled: boolean; afterSection: string },
  /** Etiqueta "Envío rápido" en tarjetas de productos disponibles. Pon enabled: false para ocultarla. */
  fastShipping: { enabled: true, label: "Envío rápido" },
  /** Slug de la etiqueta de producto en WooCommerce que marca "Envío gratis". */
  freeShippingTag: "envio-gratis",
  /**
   * Etiquetas de producto (Productos → Etiquetas en WooCommerce) que controlan la página de detalle:
   * original → insignia "Original [marca]"; generico → "Genérico de calidad".
   */
  productTags: { original: "original", generic: "generico" },
  shipping: {
    carrier: "Cargo Expreso",
    /** Días hábiles (sin domingos) para la fecha estimada de entrega. */
    minDays: 2,
    maxDays: 3,
    timeZone: "America/Guatemala",
  },
  /**
   * Orden de compra. Montos en centavos. Estos valores pasarán al panel cuando exista el backend;
   * mientras tanto se editan aquí. Las cuentas bancarias son de EJEMPLO: reemplázalas antes de publicar.
   */
  checkout: {
    /** Costo de envío cuando el subtotal no alcanza freeShippingThreshold. Valor de ejemplo. */
    shippingCost: 3500,
    /** Valor inicial del límite para Consumidor Final (Q2,500.00). Se cambia en /admin/ajustes. */
    cfLimit: 250000,
    bankAccounts: [
      { bank: "Banrural", type: "Monetaria", number: "0000000000", holder: "NUVEX (titular de ejemplo)" },
    ],
    /** Bancos para "¿Dónde hiciste el pago?". */
    banks: ["Banrural", "Banco Industrial", "BAM", "G&T Continental", "BAC Credomatic", "Banco Promerica", "Bantrab", "Banco Internacional", "Ficohsa", "CHN", "Otro"],
    receiptMaxBytes: 5 * 1024 * 1024,
    receiptTypes: ["image/jpeg", "image/png", "application/pdf"],
    /** Rastreo de Cargo Expreso. Si incluye {guia} se reemplaza por el número de guía. */
    trackingUrl: "https://www.cargoexpreso.com/",
  },
  /** Programa Puntos NUVEX (valores de ejemplo; pasarán al panel). */
  points: {
    enabled: true,
    /** Puntos que se ganan por cada `perAmount` centavos pagados. */
    earn: { points: 1, perAmount: 1000 },
    perReview: 20,
    /** Valor de un punto en centavos (100 pts = Q10.00). */
    pointValue: 10,
    minRedeem: 100,
    redeemBlocks: [100, 200, 500],
    couponDays: 30,
    minReviewChars: 20,
  },
  /**
   * Sección "Descubre más" (círculos debajo de las categorías). El slug debe existir
   * en WooCommerce; la foto del círculo es la imagen de la categoría en WooCommerce.
   */
  discover: {
    title: "Descubre más",
    subtitle: "Encuentra todo lo que tu celular necesita",
    categories: [
      { label: "Memorias USB", slug: "memorias-usb", icon: "usb" },
      { label: "Adaptadores OTG", slug: "adaptadores-otg", icon: "otg" },
      { label: "Vidrios templados", slug: "vidrios-templados", icon: "glass" },
      { label: "Micrófonos inalámbricos", slug: "microfonos-inalambricos", icon: "mic" },
      { label: "Memorias RAM", slug: "memorias-ram", icon: "ram" },
      { label: "Audífonos", slug: "audifonos", icon: "headphones" },
      { label: "Cargadores", slug: "cargadores", icon: "charger" },
      { label: "Soportes", slug: "soportes", icon: "stand" },
    ] satisfies DiscoverCategory[],
  },
  helpLinks: [
    { label: "Preguntas frecuentes", href: "/preguntas-frecuentes" },
    { label: "Políticas de envío y garantía", href: "/politicas-de-envio-y-garantia" },
  ],
  legalLinks: [
    { label: "Términos y condiciones", href: "/terminos-y-condiciones" },
    { label: "Política de privacidad", href: "/politica-de-privacidad" },
    { label: "Política de garantía", href: "/politica-de-garantia" },
    { label: "Ayuda", href: "/ayuda" },
  ],
  slides: [
    {
      id: "iphone",
      eyebrow: "Nuevo en la tienda",
      title: "Protege tu iPhone con estilo",
      text: "Protectores, fundas y cargadores originales para tu modelo.",
      cta: { label: "Ver accesorios iPhone", href: "/productos?categoria=accesorios-iphone" },
      tone: "pink",
      icon: "smartphone",
    },
    {
      id: "samsung",
      eyebrow: "Carga rápida",
      title: "Todo para tu Samsung Galaxy",
      text: "Cargadores, cables y fundas para la línea Galaxy.",
      cta: { label: "Ver accesorios Samsung", href: "/productos?categoria=accesorios-samsung" },
      tone: "blue",
      icon: "charger",
    },
    {
      id: "envios",
      eyebrow: "Envíos a todo el país",
      title: "Envío gratis desde Q350",
      text: "Recibe tus accesorios en cualquier departamento de Guatemala.",
      cta: { label: "Explorar productos", href: "/productos" },
      tone: "white",
      icon: "truck",
    },
  ] satisfies HeroSlide[],
};

/** Enlace a WhatsApp con mensaje opcional, o null si no hay número configurado. */
export function whatsappLink(message?: string) {
  if (!siteConfig.whatsappNumber) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${siteConfig.whatsappNumber}${text}`;
}

/**
 * Para los botones de WhatsApp que siempre se muestran (flotante y "Preguntar por este producto").
 * Con número configurado abre el chat de la tienda; sin número, WhatsApp abre el mensaje ya escrito
 * y la persona elige el chat. Configura NEXT_PUBLIC_WHATSAPP_NUMBER para que llegue a la tienda.
 */
export function whatsappButtonLink(message: string) {
  return whatsappLink(message) ?? `https://wa.me/?text=${encodeURIComponent(message)}`;
}

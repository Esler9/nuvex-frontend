/**
 * Temporadas de ofertas del inicio (Guatemala). Cada una aparece solo entre sus fechas y muestra
 * los productos que ya tienen descuento real en WooCommerce o una promoción activa del panel.
 *
 * Para cambiar textos o fechas edita la lista `seasons`. `enabled: false` apaga una temporada.
 * Si dos temporadas coinciden, gana la que está primero en la lista.
 */

export type SeasonTone = "red" | "orange" | "blue" | "dark";
export type SeasonIcon = "gift" | "sparkles" | "banknote" | "backpack" | "heart" | "flower" | "palm" | "flag" | "percent";

export type Season = {
  slug: string;
  enabled: boolean;
  /** Texto pequeño sobre el título. */
  eyebrow: string;
  /** Nombre de la sección, p. ej. "Ofertas de Navidad". */
  title: string;
  /** Frase de apoyo. Evita urgencia falsa ("¡últimas horas!") si no es cierta. */
  text: string;
  tone: SeasonTone;
  icon: SeasonIcon;
  /** Devuelve [inicio, fin] (inclusive) para el año dado, como fechas "YYYY-MM-DD". */
  range: (year: number) => [string, string];
};

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
/** Suma días a una fecha "YYYY-MM-DD" (en UTC, sin efectos de horario). */
function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
const fixed = (m1: number, d1: number, m2: number, d2: number) => (y: number): [string, string] => [ymd(y, m1, d1), ymd(y, m2, d2)];

/** Domingo de Resurrección (algoritmo gregoriano anónimo). */
function easter(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return ymd(year, month, day);
}

/** Black Friday: cuarto viernes de noviembre. */
function blackFriday(year: number) {
  const firstDow = new Date(Date.UTC(year, 10, 1)).getUTCDay(); // 0 = domingo
  const firstFriday = 1 + ((5 - firstDow + 7) % 7);
  return ymd(year, 11, firstFriday + 21);
}

export const seasons: Season[] = [
  {
    slug: "black-friday",
    enabled: true,
    eyebrow: "Black Friday",
    title: "Ofertas Black Friday",
    text: "Descuentos especiales en accesorios para tu celular, solo esta semana.",
    tone: "dark",
    icon: "percent",
    // Del lunes anterior al Cyber Monday.
    range: (y) => [addDays(blackFriday(y), -4), addDays(blackFriday(y), 3)],
  },
  {
    slug: "navidad",
    enabled: true,
    eyebrow: "Temporada navideña",
    title: "Ofertas de Navidad",
    text: "Regalos que sí van a usar: accesorios con descuento para toda la familia.",
    tone: "red",
    icon: "gift",
    range: fixed(12, 16, 12, 25),
  },
  {
    slug: "aguinaldo",
    enabled: true,
    eyebrow: "Temporada de aguinaldo",
    title: "Ofertas para estrenar con tu aguinaldo",
    text: "Date un gusto y renueva tus accesorios con precios especiales.",
    tone: "orange",
    icon: "banknote",
    range: fixed(12, 1, 12, 15),
  },
  {
    slug: "ano-nuevo",
    enabled: true,
    eyebrow: "Feliz año nuevo",
    title: "Ofertas de Año Nuevo",
    text: "Empieza el año con tu celular protegido y siempre cargado.",
    tone: "dark",
    icon: "sparkles",
    // Cruza de año: del 26 de diciembre al 3 de enero.
    range: (y) => [ymd(y - 1, 12, 26), ymd(y, 1, 3)],
  },
  {
    slug: "regreso-a-clases",
    enabled: true,
    eyebrow: "Enero, mes escolar",
    title: "Ofertas de regreso a clases",
    text: "Todo listo para el ciclo escolar: cargadores, audífonos y memorias con descuento.",
    tone: "blue",
    icon: "backpack",
    range: fixed(1, 4, 1, 31),
  },
  {
    slug: "dia-del-carino",
    enabled: true,
    eyebrow: "14 de febrero",
    title: "Ofertas del Día del Cariño",
    text: "Sorprende a esa persona especial con un detalle que usará todos los días.",
    tone: "red",
    icon: "heart",
    range: fixed(2, 1, 2, 14),
  },
  {
    slug: "semana-santa",
    enabled: true,
    eyebrow: "Semana Santa",
    title: "Ofertas para tu viaje de Semana Santa",
    text: "Sal de paseo con batería de sobra y tu celular bien protegido.",
    tone: "blue",
    icon: "palm",
    // Dos semanas antes del Domingo de Resurrección (incluye Domingo de Ramos).
    range: (y) => [addDays(easter(y), -14), easter(y)],
  },
  {
    slug: "dia-de-la-madre",
    enabled: true,
    eyebrow: "10 de mayo",
    title: "Ofertas para el Día de la Madre",
    text: "Consiente a mamá con un regalo práctico y bonito.",
    tone: "red",
    icon: "flower",
    range: fixed(5, 1, 5, 10),
  },
  {
    slug: "bono-14",
    enabled: true,
    eyebrow: "Temporada de Bono 14",
    title: "Ofertas para aprovechar tu Bono 14",
    text: "Haz que tu bono rinda más con estos descuentos.",
    tone: "orange",
    icon: "banknote",
    range: fixed(7, 1, 7, 20),
  },
  {
    slug: "independencia",
    enabled: true,
    eyebrow: "15 de septiembre",
    title: "Ofertas patrias de septiembre",
    text: "Celebramos a Guatemala con precios especiales en accesorios.",
    tone: "blue",
    icon: "flag",
    range: fixed(9, 1, 9, 15),
  },
];

/** Fecha de hoy en Guatemala como "YYYY-MM-DD". */
export function todayInGuatemala(now = new Date()) {
  // en-CA formatea como YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guatemala", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Temporada vigente hoy, o null. Revisa el año actual y el siguiente (Año Nuevo cruza de año). */
export function currentSeason(today = todayInGuatemala()): Season | null {
  const year = Number(today.slice(0, 4));
  for (const season of seasons) {
    if (!season.enabled) continue;
    for (const y of [year, year + 1]) {
      const [start, end] = season.range(y);
      if (today >= start && today <= end) return season;
    }
  }
  return null;
}

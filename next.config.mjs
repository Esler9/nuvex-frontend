/** Cabeceras de seguridad para todas las páginas. */
const securityHeaders = [
  // El navegador no adivina tipos de archivo (evita que un archivo subido se ejecute como HTML).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Nadie puede meter la tienda en un iframe (evita "clickjacking" sobre el carrito o el panel).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  // Solo https durante 1 año (el navegador lo ignora si el sitio se abre por http, p. ej. en local).
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // No anunciar "X-Powered-By: Next.js".
  poweredByHeader: false,
  experimental: {
    // Subida de imágenes desde /admin: hasta 4 archivos de 4 MB por envío, más el margen de multipart.
    serverActions: { bodySizeLimit: "17mb" },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // El panel y los pedidos nunca se guardan en cachés compartidas ni los indexa Google.
      { source: "/admin/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/pedido/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;

=== Nuvex Headless ===
Requires at least: 6.4
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPL-2.0-or-later

Conecta WordPress + WooCommerce con la tienda Nuvex (Next.js).

== Qué hace ==

1. Actualización instantánea: al guardar un producto, cambiar existencias (también por pedidos),
   editar categorías, páginas o entradas, avisa a la tienda para que se actualice al momento.
   Los avisos van firmados con HMAC-SHA256 y la tienda rechaza los que no tengan firma válida
   o tengan más de 5 minutos.
2. Modo headless (opcional): las páginas públicas de WordPress redirigen a la tienda. El panel,
   la API, las vistas previas y los usuarios que editan contenido no se redirigen.
3. Endurecimiento: desactiva XML-RPC, oculta la lista de usuarios de la API a visitantes, quita la
   versión de WordPress del HTML, limita CORS de la API a la tienda y desactiva el editor de
   archivos del panel.

== Instalación ==

1. Genera una clave de al menos 32 caracteres (p. ej. `openssl rand -hex 32`).
2. En el servidor de la tienda (Hostinger, variables de entorno): NUVEX_REVALIDATE_SECRET=<clave>
   y vuelve a desplegar.
3. En wp-config.php de WordPress, antes de "That's all, stop editing!":
   define( 'NUVEX_REVALIDATE_SECRET', '<la misma clave>' );
4. Sube nuvex-headless.zip en Plugins → Añadir nuevo → Subir plugin, y actívalo.
5. Ajustes → Nuvex Headless: escribe la dirección de la tienda (https://...) y pulsa
   "Enviar aviso de prueba". Debe decir "Conexión correcta".
6. Cuando la tienda esté publicada, activa "Modo headless".

Nunca compartas la clave ni la subas a git.

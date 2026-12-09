# Cine Faro (demo)

Sitio de muestra para salas de cine: recorrido 3D guiado por el scroll (de las puertas a la butaca y el proyector encendiendo la pantalla), cartelera por día y formato, compra de entradas con mapa de butacas, combos de confitería, pago y entrada con QR que se envía por WhatsApp.

Sitio: https://cine.qiuagency.com

Es una demostración. Las películas, horarios, precios y pagos son inventados; no se venden entradas ni se procesan pagos.

## Cómo está hecho
- Estático, sin compilación: `index.html`, `css/`, `js/` y `vendor/` (three.js y el generador de QR, versión fija).
- `js/datos.js`: sala, películas, horarios, precios, combos, salas, membresías y plano de butacas. Para un cliente se cambia este archivo.
- `js/escena.js`: escena three.js del recorrido. Si el teléfono no tiene WebGL o pide menos movimiento, se muestra una portada fija.
- Las reservas de prueba se envían al WhatsApp de QIU (`SALA.whatsapp`). En cada cliente va su número.

## Páginas
`index.html` (recorrido 3D), `cartelera.html`, `pelicula.html?id=…`, `confiteria.html`, `salas.html`, `promociones.html`, `club.html`, `eventos.html`, `contacto.html`. La barra, el pie y la taquilla salen de `js/comun.js` y `js/taquilla.js`; el contenido de cada página, de `js/paginas.js`.

## Imágenes (Higgsfield)
Todas las fotos se generaron con Higgsfield (Nano Banana Pro) en la cuenta de QIU. En `js/datos.js` cada película, obra o sala tiene el nombre de su archivo (`hf_…`); el sitio las pide redimensionadas en WebP al servicio de imágenes de Higgsfield. Si una foto no carga, se dibuja un afiche de respaldo con la paleta de la película u obra. No borres esas imágenes de la biblioteca de Higgsfield: el sitio las usa.

## Publicación
GitHub Pages desde la rama `main`. Dominio en `CNAME`; en GoDaddy, registro CNAME `cine` → `jesusrojasquero94-ctrl.github.io`.

Sitio desarrollado por Qiu Agency, de Qiu Capital Group C.A. RIF: J508801920.

## Compartir y SEO
`img/og.jpg` (1200 × 630) es la miniatura que aparece al compartir el enlace en WhatsApp, Instagram, Facebook o X. Cada página lleva sus etiquetas Open Graph y Twitter, URL canónica, favicon en SVG, PNG e ICO, ícono para iPhone (`apple-touch-icon.png`), `site.webmanifest`, `sitemap.xml`, `robots.txt` y datos estructurados de schema.org en el inicio. `404.html` es la página de error.

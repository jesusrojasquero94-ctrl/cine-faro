# Cine Faro (demo)

Sitio de muestra para salas de cine: recorrido 3D guiado por el scroll (de las puertas a la butaca y el proyector encendiendo la pantalla), cartelera por día y formato, compra de entradas con mapa de butacas, combos de confitería, pago y entrada con QR que se envía por WhatsApp.

Sitio: https://cine.qiuagency.com

Es una demostración. Las películas, horarios, precios y pagos son inventados; no se venden entradas ni se procesan pagos.

## Cómo está hecho
- Estático, sin compilación: `index.html`, `css/`, `js/` y `vendor/` (three.js y el generador de QR, versión fija).
- `js/datos.js`: sala, películas, horarios, precios, combos, salas, membresías y plano de butacas. Para un cliente se cambia este archivo.
- `js/escena.js`: escena three.js del recorrido. Si el teléfono no tiene WebGL o pide menos movimiento, se muestra una portada fija.
- Las reservas de prueba se envían al WhatsApp de QIU (`SALA.whatsapp`). En cada cliente va su número.

## Imágenes (Higgsfield)
Si falta una imagen, el sitio dibuja un afiche con los colores de la película, así que se puede publicar sin ellas. Para colocarlas, guárdalas en WebP con estos nombres:

| Archivo | Qué es | Formato |
|---|---|---|
| `img/pantalla.webp` | Lo que se ve en la pantalla al final del recorrido | 16:9, 1600 px |
| `img/hero.webp` | Portada fija para teléfonos sin 3D | 16:9 |
| `img/cartelera/<id>.webp` | Afiche de cada película (`marea-alta`, `orbita-cero`, `guardianes-del-morro`, `ruta-9`, `noches-de-bolero`, `el-ultimo-verano`) | 2:3, 800 px |
| `img/cartelera/<id>.webp` | Próximamente (`cielo-de-cobre`, `la-casa-del-cerro`, `kilometro-cero`) | 16:10 |
| `img/salas/<id>.webp` | `sala-max`, `sala-4d`, `sala-vip`, `sala-peques` | 3:4 |
| `img/confiteria/<id>.webp` | `combo-faro`, `combo-pareja`, `combo-nino`, `cotufa-caramelo`, `tequenos`, `nachos`, `refresco`, `agua` | 1:1 |
| `img/og.jpg` | Vista previa al compartir el enlace | 1200 × 630 |

## Publicación
GitHub Pages desde la rama `main`. Dominio en `CNAME`; en GoDaddy, registro CNAME `cine` → `jesusrojasquero94-ctrl.github.io`.

Sitio desarrollado por Qiu Agency, de Qiu Capital Group C.A. RIF: J508801920.

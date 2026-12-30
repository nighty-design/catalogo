# Catálogo Mateiko

Catálogo online de mates, combos, bombillas, termos, canastas, vasos, yerberos y box de regalo. Los pedidos se hacen por WhatsApp.

## Cómo verlo

Es una página estática: no necesita instalar nada.

- **En tu compu:** abrí `index.html` con el navegador.
- **En GitHub Pages:** subí esta carpeta a un repositorio y activá Pages en *Settings → Pages → Deploy from a branch → main / (root)*. La página va a quedar en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Archivos

- `index.html`: la página completa (diseño, carrito, probador de grabado y taller).
- `letras.js`: las 28 tipografías del probador, para que los archivos del Taller salgan con la letra real. Solo se carga al exportar.
- `products.js`: la lista de productos (nombre, precio minorista, descripción, fotos y categoría).
- `envios.js`: tarifas de Correo Argentino, zonas y pesos del cotizador de envíos.
- `opinar/`: página aparte donde los compradores dejan su opinión. `netlify/functions/`: lo que la guarda y la muestra. `opiniones.js`: opiniones cargadas a mano.
- `ficha.js`: textos y armado de la página de cada producto. `producto.js` y `producto.css`: el zoom y el diseño de esa página.
- `img/`: fotos de los productos, el logo y la mascota animada (`mk-anim24` en compu y `mk-anim12-cel` en celular; `.avif` es la liviana y `.webp` el respaldo). Al principio se ve `mk-quieto.webp`.
- `img/m/`: fotos chicas para el catálogo. Al sumar o cambiar fotos, corré `python3 miniaturas.py`. Si no, se usa la foto grande, que tarda más.

## Editar la web sin Claude

La web vive en dos cuentas tuyas: **GitHub** guarda los archivos y **Netlify** los publica. No depende de Claude. Desde el navegador, en la compu o en el celular:

1. Entrá a https://github.com/nighty-design/catalogo con tu usuario.
2. Abrí el archivo: `products.js` para productos y precios, `envios.js` para tarifas de envío, `index.html` para textos.
3. Tocá el lápiz (*Edit this file*) y cambiá lo que necesites, sin borrar comillas, comas ni llaves.
4. Tocá *Commit changes*. En un minuto, más o menos, Netlify publica el cambio solo.

**Subir una foto:** entrá a la carpeta `img`, *Add file → Upload files*, y después usá ese nombre de archivo en `products.js`.

**Si algo quedó mal:** en GitHub, *Commits* muestra cada cambio con lo que se tocó, para volver a dejarlo como estaba. En Netlify, la sección *Deploys* muestra si la publicación falló; en ese caso la web sigue mostrando la versión anterior.

**Copia de seguridad:** en GitHub, *Code → Download ZIP* baja la web completa.

## Opiniones de compradores

Compartí https://mateikogh.netlify.app/opinar/. Lo que escriben aparece solo en la portada, con nombre y localidad. Las que traen enlaces, teléfonos o insultos quedan en espera en el panel, para que decidas si se publican.

**Panel privado:** `/opinar/panel/` muestra todas, también las que están en espera, y tiene botones para publicarlas o sacarlas. Se abre solo con el link completo, que termina con la clave. No lo compartas ni lo pongas acá: este repositorio es público. Para cambiar la clave, elegí una larga al azar, calculá su SHA-256 y reemplazá `HUELLA` en `netlify/comun/clave.mjs`.

**Planilla:** `/api/opiniones.csv` tiene las publicadas, para usar con `IMPORTDATA` en Google Sheets.

Las opiniones se guardan en Netlify (*Blobs*), no en GitHub.

## Cambiar las tarifas de envío

Abrí `envios.js` y actualizá los números de `tarifas` y el mes de `vigencia`. Están en pesos, sin puntos, por peso y por zona. En `pesos` va el peso aproximado de cada categoría ya embalada. Si un producto pesa distinto, agregale `"kg":1.5` en `products.js`.

El cotizador es aproximado y no está conectado con Correo Argentino: si ellos aumentan, hay que actualizarlo acá.

## Cómo editar un producto

Abrí `products.js`. Cada producto se ve así:

```js
{id:'box1', t:'Nombre', p:31990, d:'Descripción', img:'img/box1-1.jpg', imgs:['img/box1-1.jpg'], g:['box']}
```

- `p` es el precio en pesos, sin puntos.
- `g` es la categoría: `mates` + subcategoría (`imp`, `tor`, `cam`, `cri`, `tmc`, `ran`), o `com` (combos), `box`, `ter`, `bom`, `can`, `vas`, `yer`.
- `imgs` lista todas las fotos del producto (la página muestra un botón para pasarlas).
- `inc` (en los combos) es la lista de lo que trae: sale en "Incluye".

Los combos tienen `"fijo":1`: su precio no cambia solo. Si cambia el de alguna de sus partes, actualizalo a mano.

## Una página por producto

Cada producto tiene su página en `/producto/ID/` (por ejemplo `/producto/imp3/`), con foto ampliable, descripción, detalles, cuidados y envíos. `generar.js` las arma solo en cada publicación: al sumar un producto en `products.js` ya tiene la suya.

La descripción larga se arma con el título y la descripción corta. Para escribirla a mano, agregá `dl:'Tu texto'` al producto (con `\n\n` entre párrafos).

En `index.html`, no borres las marcas `/*<tienda>*/`: indican qué parte del pedido usan también esas páginas. Para verlas en tu compu: `node generar.js` y abrí la carpeta con un servidor local (`python3 -m http.server`).

## Stock y precios automáticos

Todas las mañanas (7:52) la web compara sus productos con el listado de reposición: actualiza los precios, marca con la banda "Sin stock" los que se agotaron y la saca cuando vuelven. `/api/stock.js` se lo pasa a las páginas. El panel privado `/opinar/panel/stock/` muestra los cambios y los productos nuevos, y tiene un botón para revisar en el momento.

En `products.js`:

- `"cod"` es el código del producto en ese listado. Con `"cod":0` queda sin stock; si no tiene `cod`, no se controla.
- `"gp"` calcula el precio como si fuera de otra categoría (por ejemplo `"gp":"box"` en un combo que figura entre los termos).
- `"fijo":1` deja el precio que pongas vos: la revisión no lo cambia. **Si cambiás un precio a mano, agregá `"fijo":1`**, porque si no vuelve al calculado.

Un cambio de precio de más de 40% no se aplica solo: espera en el panel. La dirección del listado y el margen están en Netlify (*Environment variables*, `STOCK_ORIGEN` y `STOCK_GANANCIA`), no acá.

## Ocultar un producto sin borrarlo

Agregale `"off":1` en `products.js`. Para volver a mostrarlo, sacá esa marca. Hoy están ocultos los del Día de la Madre, los del Día del Padre, tres rancheros y un box duplicado.

## Avisos por fecha

La franja roja de arriba sale de la lista `AVISOS` en `index.html`. Cada aviso desaparece solo en la fecha indicada.

## Enlaces directos

`/#com`, `/#box`, `/#mates`, `/#ter`, `/#bom`, `/#can`, `/#vas` y `/#yer` abren cada categoría. `/#p-imp3` lleva a un producto por su `id`.

## Una página por categoría

`generar.js` arma `/mates/`, `/combos/`, `/box/`, `/termos/`, `/bombillas/`, `/canastas/`, `/vasos/` y `/yerberos/`, más el mapa del sitio. Netlify lo ejecuta solo en cada publicación. Para verlas en tu compu: `node generar.js`.

# Catálogo Mateiko

Catálogo online de mates, bombillas, termos, canastas, vasos, yerberos y box de regalo. Los pedidos se hacen por WhatsApp.

## Cómo verlo

Es una página estática: no necesita instalar nada.

- **En tu compu:** abrí `index.html` con el navegador.
- **En GitHub Pages:** subí esta carpeta a un repositorio y activá Pages en *Settings → Pages → Deploy from a branch → main / (root)*. La página va a quedar en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Archivos

- `index.html`: la página completa (diseño, carrito, probador de grabado y taller).
- `letras.js`: las 28 tipografías del probador, para que los archivos del Taller salgan con la letra real. Solo se carga al exportar.
- `products.js`: la lista de productos (nombre, precio minorista, descripción, fotos y categoría).
- `img/`: fotos de los productos, el logo y la mascota animada (`mk-anim24.webp` en compu, 24 cuadros por segundo, y `mk-anim12-cel.webp` en celular, 12 cuadros por segundo).

## Cómo editar un producto

Abrí `products.js`. Cada producto se ve así:

```js
{id:'box1', t:'Nombre', p:31990, d:'Descripción', img:'img/box1-1.jpg', imgs:['img/box1-1.jpg'], g:['box']}
```

- `p` es el precio en pesos, sin puntos.
- `g` es la categoría: `mates` + subcategoría (`imp`, `tor`, `cam`, `cri`, `tmc`, `ran`), o `box`, `ter`, `bom`, `can`, `vas`, `yer`.
- `imgs` lista todas las fotos del producto (la página muestra un botón para pasarlas).

## Ocultar un producto sin borrarlo

Agregale `"off":1` en `products.js`. Para volver a mostrarlo, sacá esa marca. Hoy están ocultos los del Día de la Madre, los del Día del Padre, los rancheros sin stock y un box duplicado.

## Avisos por fecha

La franja roja de arriba sale de la lista `AVISOS` en `index.html`. Cada aviso desaparece solo en la fecha indicada.

## Enlaces directos

`/#box`, `/#mates`, `/#ter`, `/#bom`, `/#can`, `/#vas` y `/#yer` abren cada categoría. `/#p-imp3` lleva a un producto por su `id`.

## Una página por categoría

`generar.js` arma `/mates/`, `/box/`, `/termos/`, `/bombillas/`, `/canastas/`, `/vasos/` y `/yerberos/`, más el mapa del sitio. Netlify lo ejecuta solo en cada publicación. Para verlas en tu compu: `node generar.js`.

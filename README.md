# Catálogo Mateiko

Catálogo online de mates, bombillas, termos, canastas, vasos, yerberos y box de regalo. Los pedidos se hacen por WhatsApp.

## Cómo verlo

Es una página estática: no necesita instalar nada.

- **En tu compu:** abrí `index.html` con el navegador.
- **En GitHub Pages:** subí esta carpeta a un repositorio y activá Pages en *Settings → Pages → Deploy from a branch → main / (root)*. La página va a quedar en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Archivos

- `index.html`: la página completa (diseño, carrito, probador de grabado y taller).
- `products.js`: la lista de productos (nombre, precio minorista, descripción, fotos y categoría).
- `img/`: fotos de los productos, el logo y la mascota animada (`mk-anim4.webp`).

## Cómo editar un producto

Abrí `products.js`. Cada producto se ve así:

```js
{id:'box1', t:'Nombre', p:31990, d:'Descripción', img:'img/box1-1.jpg', imgs:['img/box1-1.jpg'], g:['box']}
```

- `p` es el precio en pesos, sin puntos.
- `g` es la categoría: `mates` + subcategoría (`imp`, `tor`, `cam`, `cri`, `tmc`, `ran`), o `box`, `ter`, `bom`, `can`, `vas`, `yer`.
- `imgs` lista todas las fotos del producto (la página muestra un botón para pasarlas).

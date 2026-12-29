/* ===========================================================
   Catalogo de piezas.
   Generado por admin.html el 29/12/2026, 7:51:54 p. m..
   Se puede editar a mano respetando el formato.
   =========================================================== */

/* precio: numero en pesos uruguayos. precioHasta: opcional, rango de precios.
   colores: opcional, una foto por color; el primero es la foto principal (img).
   medidas: opcional, cada medida con su precio; precio es el de la primera. */
const PRODUCTOS = [
  { slug: "andujar", nombre: "Andújar", cat: "azulejos", precio: 150, medida: "Azulejo", img: "andujar.jpg", colores: [{ nombre: "Marrón Pastel", img: "andujar.jpg" }, { nombre: "Amarillo Maiz", img: "andujar-amarillo-maiz-mxdx7xe31.jpg" }], medidas: [{ nombre: "10 x 10 cm", precio: 150 }, { nombre: "15 x 15 cm", precio: 270 }] },
  { slug: "aranjuez", nombre: "Aranjuez", cat: "azulejos", precio: 150, medida: "Azulejo", img: "aranjuez.jpg", colores: [{ nombre: "Refencia - Clasico", img: "aranjuez.jpg" }, { nombre: "Clasico", img: "aranjuez-clasico-mxch35311.jpg" }, { nombre: "Negro", img: "aranjuez-negro-mxch35312.jpg" }], medidas: [{ nombre: "10 x 10 cm", precio: 150 }, { nombre: "15 x 15 cm", precio: 270 }] },
  { slug: "florencia", nombre: "Florencia", cat: "azulejos", precio: 150, medida: "Azulejo", img: "florencia.jpg", colores: [{ nombre: "Azul", img: "florencia.jpg" }, { nombre: "Rosa", img: "florencia-rosa-mx9l42jm1.jpg" }, { nombre: "Turquesa Mate", img: "florencia-turquesa-mate-mxdx9x0a2.jpg" }], medidas: [{ nombre: "10 x 10 cm", precio: 150 }, { nombre: "15 x 15 cm", precio: 270 }] },
  { slug: "virgen-con-guarda", nombre: "Virgen con guarda", cat: "logos", precio: 4900, medida: "Virgen con guarda 50 x 50 cm", img: "virgen-con-guarda.jpg", colores: [{ nombre: "Virgen verde con guarda", img: "virgen-con-guarda.jpg" }, { nombre: "virgen azul con guarda", img: "virgen-con-guarda-virgen-azul-con-guarda-mxmj1h5r1.jpg" }] },
  { slug: "grecco", nombre: "Grecco", cat: "azulejos", precio: 150, medida: "Azulejo", img: "grecco.jpg", colores: [{ nombre: "Marrón Pastel", img: "grecco.jpg" }, { nombre: "Turquesa Mate", img: "grecco-turquesa-mate-mxdxbcam1.jpg" }, { nombre: "Gris", img: "grecco-gris-mxdxbcam2.jpg" }, { nombre: "Rosa", img: "grecco-rosa-mxdxbcam3.jpg" }], medidas: [{ nombre: "10 x 10 cm", precio: 150 }, { nombre: "15 x 15 cm", precio: 270 }] },
  { slug: "maria-bonita", nombre: "María Bonita", cat: "azulejos", precio: 150, medida: "Azulejo", img: "maria-bonita.jpg", colores: [{ nombre: "Amarillo y Rosa", img: "maria-bonita.jpg" }, { nombre: "Celeste", img: "maria-bonita-celeste-mxdxd0oz1.jpg" }, { nombre: "Amarillo maiz y Marrón pastel", img: "maria-bonita-amarillo-maiz-y-marron-pa-mxdxd0oz2.jpg" }], medidas: [{ nombre: "10 x 10 cm", precio: 150 }, { nombre: "15 x 15 cm", precio: 270 }] },
  { slug: "maxima", nombre: "Máxima", cat: "azulejos", precio: 150, medida: "Azulejo", img: "maxima.jpg", medidas: [{ nombre: "10 x 10 cm", precio: 150 }, { nombre: "15 x 15 cm", precio: 270 }] },
  { slug: "mediterraneo", nombre: "Mediterráneo", cat: "azulejos", precio: 150, medida: "Azulejo", img: "mediterraneo.jpg", medidas: [{ nombre: "10 x 10 cm", precio: 150 }, { nombre: "15 x 15 cm", precio: 270 }] },
  { slug: "barcas", nombre: "Barcas", cat: "cuadros", precio: 1600, medida: "Cuadro cerámico", img: "barcas.jpg" },
  { slug: "sacramento", nombre: "Sacramento", cat: "azulejos", precio: 270, medida: "Azulejo 15 x 15 cm", img: "sacramento.jpg", colores: [{ nombre: "Sacramento azul", img: "sacramento.jpg" }, { nombre: "Sacramento blanco", img: "sacramento-sacramento-blanco-mxmj9bs31.jpg" }] },
  { slug: "cuerda-de-candombe", nombre: "Cuerda de Candombe", cat: "cuadros", precio: 1600, medida: "Cuadro cerámico", img: "cuerda-de-candombe.jpg" },
  { slug: "buho", nombre: "Búho", cat: "cuadros", precio: 1600, medida: "Cuadro cerámico", img: "buho.jpg" },
  { slug: "mural-flores", nombre: "Mural Flores", cat: "logos", precio: 6000, medida: "Mural 40 x 60 cm", img: "mural-flores.jpg" },
  { slug: "primavera", nombre: "Primavera", cat: "azulejos", precio: 270, medida: "Azulejo 15 x 15 cm", img: "primavera.jpg", colores: [{ nombre: "Kaki y maiz", img: "primavera.jpg" }, { nombre: "Rojo y naranja", img: "primavera-rojo-y-naranja-mxwjymec1.jpg" }] },
  { slug: "escudo-de-uruguay", nombre: "Escudo de Uruguay", cat: "cuadros", precio: 3500, medida: "Cuadro grande", img: "escudo-de-uruguay.jpg" },
  { slug: "candombero", nombre: "Candombero", cat: "cuadros", precio: 1600, medida: "Cuadro cerámico", img: "candombero.jpg" },
  { slug: "faro", nombre: "Faro", cat: "cuadros", precio: 1600, medida: "Cuadro cerámico", img: "faro.jpg" },
  { slug: "peces", nombre: "Peces torres", cat: "cuadros", precio: 1600, medida: "Cuadro cerámico", img: "peces.jpg" },
  { slug: "puerto-de-montevideo", nombre: "Puerto de Montevideo", cat: "cuadros", precio: 1600, medida: "Cuadro cerámico", img: "puerto-de-montevideo.jpg" },
  { slug: "sombras-mujer-y-caballo", nombre: "Sombras Mujer y Caballo", cat: "cuadros", precio: 1600, medida: "Cuadro cerámico", img: "sombras-mujer-y-caballo.jpg" },
  { slug: "sol-uruguayo", nombre: "Sol Uruguayo", cat: "cuadros", precio: 3500, medida: "Cuadro grande", img: "sol-uruguayo.jpg" },
  { slug: "peces-2", nombre: "Peces", cat: "cuadros", precio: 1600, medida: "Cuadro cerámico", img: "peces-2.jpg", colores: [{ nombre: "Peces marrones", img: "peces-2.jpg" }, { nombre: "Peces rojo", img: "peces-2-peces-rojo-mxfbmd4e1.jpg" }] },
  { slug: "logo-60x60", nombre: "Logo 60 x 60 centímetros", cat: "logos", precio: 7600, medida: "60 x 60 cm - a pedido", img: "logo-60x60.jpg" },
  { slug: "mural-naranjo", nombre: "Mural Naranjo", cat: "logos", precio: 6000, medida: "Mural naranjo 30 x 60 cm", img: "mural-naranjo.jpg" },
  { slug: "virgen-maria", nombre: "Virgen María", cat: "logos", precio: 2500, medida: "Virgen 30 x 30 cm", img: "virgen-maria.jpg" },
  { slug: "mural-la-escondida", nombre: "Mural La Escondida", cat: "logos", precio: 18000, medida: "Mural 90 x 90 cm Personalizable", img: "mural-la-escondida.jpg" },
  { slug: "mural-flores-y-pajaros", nombre: "Mural flores y pájaros", cat: "logos", precio: 12000, medida: "Mural 60 x 80 cm", img: "mural-flores-y-pajaros.jpg" }
];

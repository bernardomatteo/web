/* ===========================================================
   Logica del sitio: navegacion, catalogo, galeria, lightbox
   y lista de consulta (reemplaza al carrito de compra).
   Sin dependencias externas.
   =========================================================== */
(function () {
  'use strict';

  const $  = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  const precio = (n) => '$ ' + n.toLocaleString('es-UY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const nombreCat = (id) => (CATEGORIAS.find(c => c.id === id) || {}).nombre || id;

  /* ---------------------------------------------------------
     Navegacion movil y submenus
     --------------------------------------------------------- */
  function iniciarNav() {
    const header = $('.header');
    const boton = $('.hamburguesa');

    if (boton && header) {
      boton.addEventListener('click', () => {
        const abierto = header.classList.toggle('menu-abierto');
        boton.setAttribute('aria-expanded', String(abierto));
      });
    }

    // En pantallas chicas el submenu se abre al tocar la flecha, no al navegar.
    $$('.tiene-hijos > a').forEach(enlace => {
      const padre = enlace.parentElement;
      enlace.addEventListener('click', (ev) => {
        if (window.innerWidth > 960) return;
        ev.preventDefault();
        const abierto = padre.classList.toggle('submenu-abierto');
        enlace.setAttribute('aria-expanded', String(abierto));
      });
    });
  }

  /* ---------------------------------------------------------
     Lista de consulta: sustituye el carrito con pasarela.
     Se guarda en localStorage y se envia por WhatsApp o email.
     --------------------------------------------------------- */
  const CLAVE = 'bm-consulta';

  const leerLista = () => {
    let lista;
    try { lista = JSON.parse(localStorage.getItem(CLAVE)) || []; }
    catch (e) { return []; }
    return normalizarLista(lista);
  };
  const guardarLista = (lista) => {
    try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch (e) { /* modo privado */ }
  };

  // Una pieza con colores o medidas se puede pedir en mas de una version:
  // cada combinacion de color y medida es un item aparte.
  const mismoItem = (it, slug, color, medida) =>
    it.slug === slug && (it.color || '') === (color || '') && (it.medida || '') === (medida || '');
  const colorDe = (p, nombre) => (p.colores || []).find(c => c.nombre === nombre);
  const medidaDe = (p, nombre) => (p.medidas || []).find(m => m.nombre === nombre);
  const tieneColores = (p) => !!(p.colores && p.colores.length > 1);
  const tieneMedidas = (p) => !!(p.medidas && p.medidas.length > 1);

  // Los items guardados antes de que la pieza tuviera colores o medidas (o con
  // uno que ya no existe) pasan a la primera opcion, sin repetirse.
  function normalizarLista(lista) {
    const salida = [];
    lista.forEach(it => {
      const p = PRODUCTOS.find(pr => pr.slug === it.slug);
      if (!p) return;
      const nuevo = { slug: it.slug };
      if (tieneColores(p)) nuevo.color = colorDe(p, it.color) ? it.color : p.colores[0].nombre;
      if (tieneMedidas(p)) nuevo.medida = medidaDe(p, it.medida) ? it.medida : p.medidas[0].nombre;
      if (!salida.some(x => mismoItem(x, nuevo.slug, nuevo.color, nuevo.medida))) salida.push(nuevo);
    });
    return salida;
  }

  // Precio de un item: el de su medida, o el de la pieza.
  function valorItem(p, it, separador) {
    const m = medidaDe(p, it.medida);
    if (m) return precio(m.precio);
    return p.precioHasta ? precio(p.precio) + separador + precio(p.precioHasta) : precio(p.precio);
  }

  function actualizarContador() {
    const total = leerLista().length;
    $$('.contador').forEach(el => { el.textContent = String(total); });
    $$('.boton-consulta').forEach(el => {
      el.setAttribute('aria-label', total === 0
        ? 'Lista de consulta vacia'
        : 'Lista de consulta con ' + total + (total === 1 ? ' pieza' : ' piezas'));
    });
  }

  function textoConsulta() {
    const lista = leerLista();
    if (!lista.length) return '';
    const lineas = lista.map(it => {
      const p = PRODUCTOS.find(pr => pr.slug === it.slug);
      if (!p) return '- ' + it.slug;
      return '- ' + p.nombre + (it.color ? ', color ' + it.color : '') +
        ' (' + p.medida + (it.medida ? ' ' + it.medida : '') + ') ' + valorItem(p, it, ' a ');
    });
    return 'Hola Bernardo! Me interesan estas piezas:\n' + lineas.join('\n') +
           '\n\nQuedo a la espera de informacion sobre disponibilidad y envio.';
  }

  function dibujarPanel() {
    const cuerpo = $('#panel-cuerpo');
    const pie = $('#panel-pie');
    if (!cuerpo || !pie) return;

    const lista = leerLista();

    if (!lista.length) {
      cuerpo.innerHTML = '<p class="panel-vacio">Todavia no agregaste piezas.<br>' +
        'Recorre la <a href="tienda.html">tienda</a> y sumalas a tu consulta.</p>';
      pie.innerHTML = '';
      return;
    }

    const ul = document.createElement('ul');
    ul.className = 'lista-consulta';

    lista.forEach(it => {
      const p = PRODUCTOS.find(pr => pr.slug === it.slug);
      if (!p) return;
      const valor = valorItem(p, it, ' - ');

      const li = document.createElement('li');

      const color = colorDe(p, it.color);
      const img = document.createElement('img');
      img.src = 'assets/img/productos/' + (color ? color.img : p.img);
      img.alt = p.nombre;
      img.loading = 'lazy';

      const info = document.createElement('div');
      const nom = document.createElement('strong');
      nom.textContent = p.nombre;
      const det = document.createElement('span');
      det.textContent = [it.color ? 'Color ' + it.color : '', it.medida || '', valor].filter(Boolean).join(' · ');
      info.append(nom, det);

      const quitar = document.createElement('button');
      quitar.type = 'button';
      quitar.className = 'quitar';
      quitar.innerHTML = '&times;';
      quitar.setAttribute('aria-label', 'Quitar ' + [p.nombre, it.color, it.medida].filter(Boolean).join(' ') + ' de la consulta');
      quitar.addEventListener('click', () => {
        guardarLista(leerLista().filter(x => !mismoItem(x, it.slug, it.color, it.medida)));
        actualizarContador();
        dibujarPanel();
        marcarBotones();
      });

      li.append(img, info, quitar);
      ul.appendChild(li);
    });

    cuerpo.innerHTML = '';
    cuerpo.appendChild(ul);

    const mensaje = encodeURIComponent(textoConsulta());
    pie.innerHTML =
      '<a class="btn btn-wa btn-ancho" target="_blank" rel="noopener" ' +
      'href="https://wa.me/' + CONTACTO.whatsapp + '?text=' + mensaje + '">Enviar consulta por WhatsApp</a>' +
      '<p class="panel-aviso">O escribinos a ' +
      '<a href="mailto:' + CONTACTO.email + '?subject=' + encodeURIComponent('Consulta de piezas') +
      '&body=' + mensaje + '">' + CONTACTO.email + '</a>.<br>' +
      'Este sitio no procesa pagos: coordinamos todo de forma personal.</p>';
  }

  function marcarBotones() {
    const lista = leerLista();
    $$('[data-agregar]').forEach(btn => {
      const dentro = lista.some(x => mismoItem(x, btn.dataset.agregar, btn.dataset.color, btn.dataset.medida));
      btn.textContent = dentro ? 'En tu consulta' : 'Agregar a la consulta';
      btn.classList.toggle('btn-primario', dentro);
      btn.classList.toggle('btn-borde', !dentro);
    });
  }

  function abrirPanel() {
    dibujarPanel();
    $('#panel').classList.add('visible');
    $('#panel-fondo').classList.add('visible');
    document.body.classList.add('sin-scroll');
    const cerrar = $('.panel-cerrar');
    if (cerrar) cerrar.focus();
  }

  function cerrarPanel() {
    $('#panel').classList.remove('visible');
    $('#panel-fondo').classList.remove('visible');
    document.body.classList.remove('sin-scroll');
  }

  function iniciarConsulta() {
    if (!$('#panel')) return;

    $$('.boton-consulta').forEach(b => b.addEventListener('click', abrirPanel));
    $('.panel-cerrar').addEventListener('click', cerrarPanel);
    $('#panel-fondo').addEventListener('click', cerrarPanel);

    document.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-agregar]');
      if (!btn) return;
      const slug = btn.dataset.agregar;
      const color = btn.dataset.color || '';
      const medida = btn.dataset.medida || '';
      const lista = leerLista();
      if (lista.some(x => mismoItem(x, slug, color, medida))) {
        abrirPanel();
      } else {
        const item = { slug: slug };
        if (color) item.color = color;
        if (medida) item.medida = medida;
        lista.push(item);
        guardarLista(lista);
        actualizarContador();
        marcarBotones();
        abrirPanel();
      }
    });

    actualizarContador();
    marcarBotones();
  }

  /* ---------------------------------------------------------
     Catalogo con filtros por categoria
     --------------------------------------------------------- */
  function tarjetaProducto(p) {
    const valor = p.precioHasta
      ? '<span class="desde">Desde</span> ' + precio(p.precio) + ' <span class="desde">hasta</span> ' + precio(p.precioHasta)
      : precio(p.precio);

    // Con colores, la foto es un carrusel (una por color) y debajo del nombre van las muestras.
    const colores = tieneColores(p) ? p.colores : null;
    // Con medidas, se elige una y el precio es el de esa medida.
    const medidas = tieneMedidas(p) ? p.medidas : null;
    const foto = (img, alt) => '<img src="assets/img/productos/' + img + '" alt="' + alt + '" loading="lazy" width="600" height="600">';

    return '<li class="producto" data-cat="' + p.cat + '">' +
      '<article class="producto-tarjeta"' + (colores ? ' data-colores data-color-actual="0"' : '') + '>' +
        '<figure class="producto-figura">' +
          (colores
            ? '<div class="colores-pista">' + colores.map(c => foto(c.img, p.nombre + ', color ' + c.nombre)).join('') + '</div>' +
              '<button type="button" class="colores-flecha ant" data-paso-color="-1" aria-label="Color anterior">&lsaquo;</button>' +
              '<button type="button" class="colores-flecha sig" data-paso-color="1" aria-label="Color siguiente">&rsaquo;</button>'
            : foto(p.img, p.nombre)) +
          '<span class="producto-cat">' + nombreCat(p.cat) + '</span>' +
        '</figure>' +
        '<div class="producto-cuerpo">' +
          '<h3>' + p.nombre + '</h3>' +
          '<p class="producto-medida">' + p.medida + '</p>' +
          (colores
            ? '<div class="colores-muestras" role="group" aria-label="Colores">' + colores.map((c, i) =>
                '<button type="button" class="colores-muestra" data-ir-color="' + i + '" aria-pressed="' + (i === 0) + '" ' +
                'title="' + c.nombre + '" aria-label="Color ' + c.nombre + '" style="background-image:url(\'assets/img/productos/' + c.img + '\')"></button>'
              ).join('') + '</div>' +
              '<p class="colores-nombre">Color: <strong>' + colores[0].nombre + '</strong></p>'
            : '') +
          (medidas
            ? '<div class="medidas-opciones" role="group" aria-label="Medidas">' + medidas.map((md, i) =>
                '<button type="button" data-ir-medida="' + i + '" aria-pressed="' + (i === 0) + '">' + md.nombre + '</button>'
              ).join('') + '</div>'
            : '') +
          '<p class="producto-precio">' + (medidas ? precio(medidas[0].precio) : valor) + '</p>' +
          '<button type="button" class="btn btn-borde btn-sm" data-agregar="' + p.slug + '"' +
            (colores ? ' data-color="' + colores[0].nombre + '"' : '') +
            (medidas ? ' data-medida="' + medidas[0].nombre + '"' : '') + '>Agregar a la consulta</button>' +
        '</div>' +
      '</article>' +
    '</li>';
  }

  function mostrarColor(tarjeta, i) {
    const p = PRODUCTOS.find(x => x.slug === tarjeta.querySelector('[data-agregar]').dataset.agregar);
    const n = p.colores.length;
    i = (i + n) % n;
    tarjeta.dataset.colorActual = String(i);
    $('.colores-pista', tarjeta).style.transform = 'translateX(-' + i * 100 + '%)';
    $$('.colores-muestra', tarjeta).forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    $('.colores-nombre strong', tarjeta).textContent = p.colores[i].nombre;
    $('[data-agregar]', tarjeta).dataset.color = p.colores[i].nombre;
    marcarBotones();
  }

  function mostrarMedida(tarjeta, i) {
    const btn = $('[data-agregar]', tarjeta);
    const p = PRODUCTOS.find(x => x.slug === btn.dataset.agregar);
    $$('[data-ir-medida]', tarjeta).forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    $('.producto-precio', tarjeta).textContent = precio(p.medidas[i].precio);
    btn.dataset.medida = p.medidas[i].nombre;
    marcarBotones();
  }

  function iniciarColores() {
    document.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-ir-medida]');
      if (b) mostrarMedida(b.closest('.producto-tarjeta'), Number(b.dataset.irMedida));
    });
    document.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-paso-color], [data-ir-color]');
      const tarjeta = b && b.closest('[data-colores]');
      if (!tarjeta) return;
      const actual = Number(tarjeta.dataset.colorActual);
      mostrarColor(tarjeta, b.dataset.irColor !== undefined ? Number(b.dataset.irColor) : actual + Number(b.dataset.pasoColor));
    });

    // En el celular tambien se cambia de color deslizando la foto.
    let inicio = null;
    document.addEventListener('touchstart', (ev) => {
      const pista = ev.target.closest('[data-colores] .producto-figura');
      inicio = pista ? { x: ev.touches[0].clientX, y: ev.touches[0].clientY, pista: pista } : null;
    }, { passive: true });
    document.addEventListener('touchend', (ev) => {
      if (!inicio) return;
      const dx = ev.changedTouches[0].clientX - inicio.x;
      const dy = ev.changedTouches[0].clientY - inicio.y;
      const tarjeta = inicio.pista.closest('[data-colores]');
      inicio = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      mostrarColor(tarjeta, Number(tarjeta.dataset.colorActual) + (dx < 0 ? 1 : -1));
    });
  }

  function iniciarCatalogo() {
    const grilla = $('#grilla-tienda');
    if (!grilla) return;

    grilla.innerHTML = PRODUCTOS.map(tarjetaProducto).join('');

    const filtros = $('#filtros-tienda');
    if (filtros) {
      filtros.innerHTML = CATEGORIAS.map((c, i) =>
        '<button type="button" class="filtro" data-filtro="' + c.id + '" aria-pressed="' +
        (i === 0 ? 'true' : 'false') + '">' + c.nombre + '</button>'
      ).join('');

      filtros.addEventListener('click', (ev) => {
        const btn = ev.target.closest('.filtro');
        if (!btn) return;
        $$('.filtro', filtros).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        aplicarFiltro(btn.dataset.filtro);
      });
    }

    // Si la URL trae ?cat=azulejos se abre ya filtrado (los submenus la usan).
    const cat = new URLSearchParams(location.search).get('cat');
    if (cat && CATEGORIAS.some(c => c.id === cat)) {
      $$('.filtro').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filtro === cat)));
      aplicarFiltro(cat);
    } else {
      aplicarFiltro('todos');
    }

    marcarBotones();
  }

  function aplicarFiltro(cat) {
    let visibles = 0;
    $$('#grilla-tienda .producto').forEach(li => {
      const mostrar = cat === 'todos' || li.dataset.cat === cat;
      li.hidden = !mostrar;
      if (mostrar) visibles++;
    });

    const aviso = $('#sin-resultados');
    if (aviso) aviso.hidden = visibles > 0;

    const cuenta = $('#cuenta-productos');
    if (cuenta) {
      cuenta.textContent = visibles === 1
        ? 'Mostrando 1 pieza'
        : 'Mostrando ' + visibles + ' piezas';
    }
  }

  /* ---------------------------------------------------------
     Productos destacados en la portada
     --------------------------------------------------------- */
  function iniciarDestacados() {
    const grilla = $('#grilla-destacados');
    if (!grilla) return;
    const slugs = (grilla.dataset.slugs || '').split(',').map(s => s.trim()).filter(Boolean);
    const piezas = slugs.length
      ? slugs.map(s => PRODUCTOS.find(p => p.slug === s)).filter(Boolean)
      : PRODUCTOS.slice(0, 4);
    grilla.innerHTML = piezas.map(tarjetaProducto).join('');
    marcarBotones();
  }

  /* ---------------------------------------------------------
     Portada: categorias, carrusel, obras, cinta y animaciones.
     Dentro del editor de paginas (la portada se ve en un marco)
     no se duplican textos ni se animan numeros, para que lo que
     se guarda sea siempre el texto real.
     --------------------------------------------------------- */
  const enEditor = window.self !== window.top;
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Una tarjeta por categoria con piezas, con la foto de su primera pieza.
  function iniciarCategorias() {
    const lista = $('#categorias-portada');
    if (!lista) return;
    lista.innerHTML = CATEGORIAS.filter(c => c.id !== 'todos').map(c => {
      const piezas = PRODUCTOS.filter(p => p.cat === c.id);
      if (!piezas.length) return '';
      return '<li><a class="categoria" href="tienda.html?cat=' + c.id + '">' +
        '<img src="assets/img/productos/' + piezas[0].img + '" alt="" loading="lazy" width="600" height="600">' +
        '<span class="categoria-texto"><strong>' + c.nombre + '</strong>' +
        '<span>' + piezas.length + (piezas.length === 1 ? ' pieza' : ' piezas') + '</span></span>' +
      '</a></li>';
    }).join('');
  }

  // Carruseles: la pista se desliza (con el dedo, la rueda o las flechas).
  function iniciarCarruseles() {
    $$('.carrusel').forEach(car => {
      const pista = $('.carrusel-pista', car);
      const ant = $('.carrusel-flecha.ant', car);
      const sig = $('.carrusel-flecha.sig', car);
      if (!pista || !ant || !sig) return;

      const paso = () => {
        const item = pista.firstElementChild;
        const ancho = item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(pista).columnGap || 0) : pista.clientWidth;
        return Math.max(ancho, Math.floor(pista.clientWidth / ancho) * ancho);
      };
      const actualizar = () => {
        const max = pista.scrollWidth - pista.clientWidth - 2;
        ant.disabled = pista.scrollLeft <= 2;
        sig.disabled = pista.scrollLeft >= max;
        car.classList.toggle('sin-desborde', max <= 0);
      };
      ant.addEventListener('click', () => pista.scrollBy({ left: -paso(), behavior: sinMovimiento ? 'auto' : 'smooth' }));
      sig.addEventListener('click', () => pista.scrollBy({ left: paso(), behavior: sinMovimiento ? 'auto' : 'smooth' }));
      pista.addEventListener('scroll', actualizar, { passive: true });
      window.addEventListener('resize', actualizar);
      // Las tarjetas se dibujan despues (o se vuelven a dibujar desde el editor).
      new MutationObserver(actualizar).observe(pista, { childList: true });
      actualizar();
    });
  }

  // Tira de obras instaladas que avanza sola; al tocar una foto se amplia.
  function iniciarObras() {
    const tira = $('#obras-tira');
    if (!tira || typeof GALERIA === 'undefined') return;
    const fotos = GALERIA.filter(g => g.coleccion.length).slice(0, 16);
    if (!fotos.length) return;

    const items = (copia) => fotos.map((g, i) =>
      '<button type="button" class="obra" data-obra="' + i + '"' +
        (copia ? ' tabindex="-1" aria-hidden="true"' : ' aria-label="Ampliar: ' + g.alt + '"') + '>' +
        '<img src="assets/img/galeria/' + g.img + '" alt="' + (copia ? '' : g.alt) + '" loading="lazy">' +
      '</button>'
    ).join('');

    const anima = !sinMovimiento && !enEditor;
    // Para que el movimiento no tenga corte, la tira se repite una vez.
    tira.innerHTML = '<div class="obras-pista' + (anima ? ' anima' : '') + '" style="--obras:' + fotos.length + '">' +
      items(false) + (anima ? items(true) : '') + '</div>';

    tira.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-obra]');
      if (!b) return;
      imagenesActivas = fotos;
      abrirLightbox(Number(b.dataset.obra));
    });
  }

  // La cinta de valores se repite para que corra sin corte.
  function iniciarCinta() {
    const pista = $('.cinta-pista');
    if (!pista || enEditor || sinMovimiento) return;
    const grupo = $('.cinta-grupo', pista);
    const copia = grupo.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    $$('[data-editable]', copia).forEach(el => el.removeAttribute('data-editable'));
    copia.removeAttribute('data-editable');
    pista.appendChild(copia);
    pista.classList.add('anima');
  }

  // Los numeros de "30 años de taller" cuentan desde cero al aparecer.
  function iniciarContadores() {
    if (enEditor || sinMovimiento || !('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        contar(e.target);
      });
    }, { threshold: 0.6 });
    $$('.dato strong').forEach(el => {
      if (/^\D*\d[\d.]*\D*$/.test(el.textContent.trim())) obs.observe(el);
    });
  }

  function contar(el) {
    const original = el.textContent;
    const m = original.trim().match(/^(\D*)([\d.]+)(\D*)$/);
    const final = parseInt(m[2].replace(/\./g, ''), 10);
    const dur = 1400;
    const t0 = performance.now();
    const cuadro = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const valor = Math.round(final * (1 - Math.pow(1 - k, 3)));
      el.textContent = k < 1 ? m[1] + valor.toLocaleString('es-UY') + m[3] : original;
      if (k < 1) requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  }

  // Tarjetas y fotos aparecen suavemente al llegar a ellas.
  function iniciarRevelado() {
    if (enEditor || sinMovimiento || !('IntersectionObserver' in window)) return;
    const objetivos = $$('.categorias li, .tarjeta, .bloque-media, .grilla-galeria');
    if (!objetivos.length) return;
    document.documentElement.classList.add('con-revelado');
    const obs = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('revelado');
        obs.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    objetivos.forEach(el => {
      const hermanos = Array.from(el.parentElement.children);
      el.style.setProperty('--retraso', (hermanos.indexOf(el) % 4) * 90 + 'ms');
      el.classList.add('revelar');
      obs.observe(el);
    });
  }

  /* ---------------------------------------------------------
     Galeria con filtros y lightbox
     --------------------------------------------------------- */
  let imagenesActivas = [];
  let indiceActual = 0;

  function iniciarGaleria() {
    const grilla = $('#grilla-galeria');
    if (!grilla) return;

    const coleccion = grilla.dataset.coleccion || 'todas';
    const fuente = coleccion === 'todas'
      ? GALERIA
      : GALERIA.filter(g => g.coleccion.indexOf(coleccion) !== -1);

    grilla.innerHTML = fuente.map((g, i) =>
      '<button type="button" class="galeria-item" data-indice="' + i + '" aria-label="Ampliar: ' + g.alt + '">' +
        '<img src="assets/img/galeria/' + g.img + '" alt="' + g.alt + '" loading="lazy">' +
      '</button>'
    ).join('');

    imagenesActivas = fuente;

    grilla.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.galeria-item');
      if (btn) abrirLightbox(Number(btn.dataset.indice));
    });
  }

  function abrirLightbox(i) {
    const caja = $('#lightbox');
    if (!caja || !imagenesActivas.length) return;
    indiceActual = (i + imagenesActivas.length) % imagenesActivas.length;
    const item = imagenesActivas[indiceActual];
    $('#lightbox-img').src = 'assets/img/galeria/' + item.img;
    $('#lightbox-img').alt = item.alt;
    $('#lightbox-pie').textContent = item.alt + '  (' + (indiceActual + 1) + ' de ' + imagenesActivas.length + ')';
    caja.classList.add('visible');
    document.body.classList.add('sin-scroll');
    $('.lightbox-cerrar').focus();
  }

  function cerrarLightbox() {
    const caja = $('#lightbox');
    if (!caja) return;
    caja.classList.remove('visible');
    document.body.classList.remove('sin-scroll');
  }

  function iniciarLightbox() {
    const caja = $('#lightbox');
    if (!caja) return;

    $('.lightbox-cerrar').addEventListener('click', cerrarLightbox);
    $('.lightbox-ant').addEventListener('click', () => abrirLightbox(indiceActual - 1));
    $('.lightbox-sig').addEventListener('click', () => abrirLightbox(indiceActual + 1));
    caja.addEventListener('click', (ev) => { if (ev.target === caja) cerrarLightbox(); });

    document.addEventListener('keydown', (ev) => {
      if (!caja.classList.contains('visible')) return;
      if (ev.key === 'Escape') cerrarLightbox();
      if (ev.key === 'ArrowLeft') abrirLightbox(indiceActual - 1);
      if (ev.key === 'ArrowRight') abrirLightbox(indiceActual + 1);
    });
  }

  /* ---------------------------------------------------------
     Formulario de contacto: sin backend, abre WhatsApp o email
     --------------------------------------------------------- */
  function iniciarFormulario() {
    const form = $('#form-contacto');
    if (!form) return;

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const datos = new FormData(form);
      const nombre = (datos.get('nombre') || '').toString().trim();
      const apellido = (datos.get('apellido') || '').toString().trim();
      const email = (datos.get('email') || '').toString().trim();
      const mensaje = (datos.get('mensaje') || '').toString().trim();

      const cuerpo = 'Hola Bernardo!\n\n' + mensaje +
        '\n\n---\nNombre: ' + nombre + ' ' + apellido +
        (email ? '\nEmail: ' + email : '');

      const via = (datos.get('via') || 'whatsapp').toString();
      const aviso = $('#aviso-form');

      if (via === 'email') {
        location.href = 'mailto:' + CONTACTO.email +
          '?subject=' + encodeURIComponent('Consulta web de ' + nombre + ' ' + apellido) +
          '&body=' + encodeURIComponent(cuerpo);
        if (aviso) {
          aviso.textContent = 'Abrimos tu programa de correo con el mensaje listo para enviar.';
          aviso.classList.add('visible');
        }
      } else {
        window.open('https://wa.me/' + CONTACTO.whatsapp + '?text=' + encodeURIComponent(cuerpo), '_blank', 'noopener');
        if (aviso) {
          aviso.textContent = 'Abrimos WhatsApp en otra pestana con tu mensaje listo para enviar.';
          aviso.classList.add('visible');
        }
      }
    });
  }

  /* ---------------------------------------------------------
     Arranque
     --------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    iniciarNav();
    iniciarDestacados();
    // El editor de la portada (admin-portada.html) lo dispara al cambiar las piezas elegidas.
    document.addEventListener('destacados:actualizar', iniciarDestacados);
    iniciarCatalogo();
    iniciarConsulta();
    iniciarColores();
    iniciarGaleria();
    iniciarLightbox();
    iniciarFormulario();
    iniciarCategorias();
    iniciarCarruseles();
    iniciarObras();
    iniciarCinta();
    iniciarContadores();
    iniciarRevelado();

    const anio = $('#anio');
    if (anio) anio.textContent = String(new Date().getFullYear());
  });
})();

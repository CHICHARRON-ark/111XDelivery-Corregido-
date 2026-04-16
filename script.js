/**
 * 111XDelivery — Prototipo rediseñado
 * Flujo: Restaurante → Menú → Carrito → Confirmación
 */

(function () {
  'use strict';

  var RESTAURANTES = [
    { id: 'r1', nombre: 'Pizzería Napoli', categoria: 'pizza', img: './assets/rest-r1.svg', desc: 'La mejor pizza artesanal' },
    { id: 'r2', nombre: 'Sushi Roll', categoria: 'asiatica', img: './assets/rest-r2.svg', desc: 'Sabores de Japón' },
    { id: 'r3', nombre: 'Burger Norte', categoria: 'hamburguesas', img: './assets/rest-r3.svg', desc: 'Carnes premium' },
    { id: 'r4', nombre: 'Mamma Mia Express', categoria: 'pizza', img: './assets/rest-r4.svg', desc: 'Rápida y deliciosa' }
  ];

  var MENU = {
    r1: [
      { id: 'm1', nombre: 'Margarita', precio: 8.50, img: './assets/dish-m1.svg', desc: 'Tomate, mozzarella y albahaca' },
      { id: 'm2', nombre: 'Cuatro quesos', precio: 10.90, img: './assets/dish-m2.svg', desc: 'Mezcla italiana tradicional' }
    ],
    r2: [
      { id: 'm3', nombre: 'Menú maki (12 pzs)', precio: 14.00, img: './assets/dish-m3.svg', desc: 'Salmón y atún' },
      { id: 'm4', nombre: 'Yakisoba', precio: 9.50, img: './assets/dish-m4.svg', desc: 'Fideos con verduras' }
    ],
    r3: [
      { id: 'm5', nombre: 'Clásica + patatas', precio: 11.00, img: './assets/dish-m5.svg', desc: 'Con bacon y cheddar' },
      { id: 'm6', nombre: 'Veggie', precio: 10.50, img: './assets/dish-m6.svg', desc: 'Verduras frescas' }
    ],
    r4: [
      { id: 'm7', nombre: 'Calzone', precio: 9.00, img: './assets/dish-m7.svg', desc: 'Rellena de jamón y queso' },
      { id: 'm8', nombre: 'Prosciutto', precio: 11.50, img: './assets/dish-m8.svg', desc: 'Jamón italiano' }
    ]
  };

  var restauranteActual = null;
  var pedido = [];

  var elListaRest = document.getElementById('lista-restaurantes');
  var elStepRest = document.getElementById('step-restaurante');
  var elStepProd = document.getElementById('step-productos');
  var elStepRes = document.getElementById('step-resumen');
  var elStepConf = document.getElementById('step-confirmacion');
  var elTituloRest = document.getElementById('titulo-restaurante');
  var elResumenRestaurante = document.getElementById('resumen-restaurante');
  var elListaPlatos = document.getElementById('lista-platos');
  var elListaResumen = document.getElementById('lista-resumen');
  var elResumenVacio = document.getElementById('resumen-vacio');
  var elTotalSection = document.getElementById('total-section');
  var elTotal = document.getElementById('total-delivery');
  var elMsgConfirm = document.getElementById('msg-confirm');
  var elFloatingCart = document.getElementById('floating-cart');
  var elCarritoTotal = document.getElementById('carrito-total');
  var elCarritoText = document.getElementById('carrito-text');
  var elCarritoCountHeader = document.getElementById('carrito-count-header');
  var filterChips = document.querySelectorAll('.filter-chip');

  function mostrarSoloPanel(panel) {
    var panels = [elStepRest, elStepProd, elStepRes, elStepConf];
    for (var i = 0; i < panels.length; i++) {
      var p = panels[i];
      var on = p === panel;
      p.classList.toggle('active', on);
      p.hidden = !on;
    }

    elFloatingCart.hidden = (panel === elStepRest || panel === elStepConf);

    actualizarIndicadoresPasos(panel);
  }

  function actualizarIndicadoresPasos(panel) {
    var n = '0';
    if (panel === elStepRest) n = '1';
    if (panel === elStepProd) n = '2';
    if (panel === elStepRes || panel === elStepConf) n = '3';

    var indicadores = document.querySelectorAll('[data-step-indicator]');
    for (var i = 0; i < indicadores.length; i++) {
      var el = indicadores[i];
      var step = el.getAttribute('data-step-indicator');
      el.classList.toggle('active', step === n);
    }
  }

  function filtrarRestaurantes(categoria) {
    elListaRest.innerHTML = '';
    for (var i = 0; i < RESTAURANTES.length; i++) {
      var r = RESTAURANTES[i];
      if (categoria !== 'todas' && r.categoria !== categoria) continue;
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card-rest';
      btn.setAttribute('data-rest', r.id);
      btn.innerHTML =
        '<span class="card-rest__media"><img src="' +
        r.img +
        '" width="76" height="76" alt="" loading="lazy"></span>' +
        '<span class="card-rest__body"><strong>' +
        escapeHtml(r.nombre) +
        '</strong><span class="tag">' +
        escapeHtml(r.desc) +
        '</span></span>';
      li.appendChild(btn);
      elListaRest.appendChild(li);
    }
  }

  function escapeHtml(s) {
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function abrirMenu(restId) {
    restauranteActual = restId;
    var r = null;
    for (var i = 0; i < RESTAURANTES.length; i++) {
      if (RESTAURANTES[i].id === restId) {
        r = RESTAURANTES[i];
        break;
      }
    }
    elTituloRest.textContent = r ? r.nombre : 'Menú';
    var platos = MENU[restId] || [];
    elListaPlatos.innerHTML = '';
    for (var j = 0; j < platos.length; j++) {
      var pl = platos[j];
      var li = document.createElement('li');
      li.className = 'plato-row';
      li.innerHTML =
        '<img class="plato-thumb" src="' +
        pl.img +
        '" width="60" height="60" alt="">' +
        '<div class="plato-info"><span class="plato-nombre">' +
        escapeHtml(pl.nombre) +
        '</span><span class="plato-desc">' +
        escapeHtml(pl.desc) +
        '</span></div>' +
        '<span class="plato-precio">' +
        formatEuros(pl.precio) +
        '</span>' +
        '<button type="button" class="btn-mini" data-add-plato="' +
        pl.id +
        '" data-nombre="' +
        escapeAttr(pl.nombre) +
        '" data-precio="' +
        pl.precio +
        '" data-img="' +
        escapeAttr(pl.img) +
        '">+</button>';
      elListaPlatos.appendChild(li);
    }
    mostrarSoloPanel(elStepProd);
  }

  function escapeAttr(s) {
    return String(s).replace(/"/g, '&quot;');
  }

  function lineaPedido(idPlato) {
    for (var i = 0; i < pedido.length; i++) {
      if (pedido[i].idPlato === idPlato) return pedido[i];
    }
    return null;
  }

  function totalItems() {
    var t = 0;
    for (var i = 0; i < pedido.length; i++) {
      t += pedido[i].cantidad;
    }
    return t;
  }

  function agregarPlato(idPlato, nombre, precio, img) {
    var linea = lineaPedido(idPlato);
    if (linea) {
      linea.cantidad += 1;
    } else {
      pedido.push({
        idPlato: idPlato,
        nombre: nombre,
        precioUnit: precio,
        cantidad: 1,
        img: img
      });
    }
    actualizarCarritoUI();
    animateCartAdd();
  }

  function animateCartAdd() {
    var toast = document.getElementById('cart-toast');
    var badge = document.getElementById('carrito-count');

    toast.classList.add('show');

    badge.style.animation = 'none';
    void badge.offsetWidth;
    badge.style.animation = 'badgePop 0.3s ease';

    setTimeout(function() {
      toast.classList.remove('show');
    }, 1500);
  }

  function cambiarCantidad(idPlato, delta) {
    var linea = lineaPedido(idPlato);
    if (!linea) return;
    linea.cantidad += delta;
    if (linea.cantidad <= 0) {
      pedido = pedido.filter(function(p) { return p.idPlato !== idPlato; });
    }
    pintarResumen();
    actualizarCarritoUI();
  }

  function totalPedido() {
    var t = 0;
    for (var i = 0; i < pedido.length; i++) {
      t += pedido[i].precioUnit * pedido[i].cantidad;
    }
    return t;
  }

  function formatEuros(n) {
    return Number(n).toFixed(2).replace('.', ',') + ' €';
  }

  function actualizarCarritoUI() {
    var count = totalItems();
    var total = totalPedido();

    elCarritoTotal.textContent = formatEuros(total);
    elCarritoCountHeader.textContent = count;

    var btn = document.getElementById('btn-carrito');
    var countBadge = document.getElementById('carrito-count');
    countBadge.textContent = count;

    if (count > 0) {
      btn.classList.remove('empty');
      elCarritoText.textContent = count + ' item' + (count > 1 ? 's' : '');
    } else {
      btn.classList.add('empty');
      elCarritoText.textContent = 'Ver carrito';
    }
  }

  function pintarResumen() {
    elListaResumen.innerHTML = '';
    if (pedido.length === 0) {
      elResumenVacio.hidden = false;
      elTotalSection.hidden = true;
    } else {
      elResumenVacio.hidden = true;
      elTotalSection.hidden = false;
    }
    for (var i = 0; i < pedido.length; i++) {
      var l = pedido[i];
      var li = document.createElement('li');
      li.className = 'resumen-line';
      li.innerHTML =
        '<img class="resumen-thumb" src="' +
        l.img +
        '" width="48" height="48" alt="">' +
        '<div class="resumen-info"><span class="resumen-nombre">' +
        escapeHtml(l.nombre) +
        '</span><span class="resumen-cantidad">Cantidad: ' +
        l.cantidad +
        '</span></div>' +
        '<span class="resumen-precio">' +
        formatEuros(l.precioUnit * l.cantidad) +
        '</span>' +
        '<div class="resumen-actions">' +
        '<button type="button" class="btn-qty" data-action="decrease" data-id="' +
        l.idPlato +
        '">−</button>' +
        '<button type="button" class="btn-qty" data-action="increase" data-id="' +
        l.idPlato +
        '">+</button>' +
        '</div>';
      elListaResumen.appendChild(li);
    }
    elTotal.textContent = formatEuros(totalPedido());
    elResumenRestaurante.textContent = 'En ' + (restauranteActual ? RESTAURANTES.find(function(r) { return r.id === restauranteActual; }).nombre : 'tu local') + ' · ' + totalItems() + ' productos';
  }

  for (var fi = 0; fi < filterChips.length; fi++) {
    filterChips[fi].addEventListener('click', (function(chip) {
      return function() {
        document.querySelectorAll('.filter-chip').forEach(function(c) {
          c.classList.remove('active');
        });
        chip.classList.add('active');
        filtrarRestaurantes(chip.getAttribute('data-cat'));
      };
    })(filterChips[fi]));
  }

  elListaRest.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-rest]');
    if (!btn) return;
    abrirMenu(btn.getAttribute('data-rest'));
  });

  elListaPlatos.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add-plato]');
    if (!b) return;
    var id = b.getAttribute('data-add-plato');
    var nombre = b.getAttribute('data-nombre');
    var precio = parseFloat(b.getAttribute('data-precio'), 10);
    var imgPlato = b.getAttribute('data-img') || '';
    agregarPlato(id, nombre, precio, imgPlato);
  });

  elListaResumen.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    var id = btn.getAttribute('data-id');
    if (action === 'increase') cambiarCantidad(id, 1);
    else if (action === 'decrease') cambiarCantidad(id, -1);
  });

  document.getElementById('btn-volver-rest').addEventListener('click', function () {
    mostrarSoloPanel(elStepRest);
  });

  document.getElementById('btn-volver-menu').addEventListener('click', function () {
    if (restauranteActual) abrirMenu(restauranteActual);
    else mostrarSoloPanel(elStepRest);
  });

  document.getElementById('btn-ver-carrito-header').addEventListener('click', function () {
    pintarResumen();
    mostrarSoloPanel(elStepRes);
  });

  document.getElementById('btn-carrito').addEventListener('click', function () {
    if (totalItems() === 0) {
      if (restauranteActual) abrirMenu(restauranteActual);
      else mostrarSoloPanel(elStepRest);
    } else {
      pintarResumen();
      mostrarSoloPanel(elStepRes);
    }
  });

  document.getElementById('btn-seguir-comprando').addEventListener('click', function () {
    if (restauranteActual) abrirMenu(restauranteActual);
    else mostrarSoloPanel(elStepRest);
  });

  document.getElementById('btn-comprar').addEventListener('click', function () {
    if (pedido.length === 0) {
      alert('Añade al menos un producto antes de confirmar.');
      return;
    }
    var nombreRest = '';
    for (var i = 0; i < RESTAURANTES.length; i++) {
      if (RESTAURANTES[i].id === restauranteActual) {
        nombreRest = RESTAURANTES[i].nombre;
        break;
      }
    }
    elMsgConfirm.textContent =
      'Tu pedido en ' +
      nombreRest +
      ' por ' +
      formatEuros(totalPedido()) +
      ' está en preparación. Tiempo aproximado: 30-40 minutos.';
    pedido = [];
    actualizarCarritoUI();
    mostrarSoloPanel(elStepConf);
  });

  document.getElementById('btn-nuevo').addEventListener('click', function () {
    restauranteActual = null;
    pedido = [];
    actualizarCarritoUI();
    mostrarSoloPanel(elStepRest);
  });

  document.getElementById('logo-link').addEventListener('click', function (e) {
    e.preventDefault();
    restauranteActual = null;
    mostrarSoloPanel(elStepRest);
  });

  filtrarRestaurantes('todas');
  actualizarCarritoUI();
})();

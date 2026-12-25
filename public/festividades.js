/*!
 * festividades.js — decoraciones automáticas para fechas festivas de Chile.
 *
 * Uso:  <script src="/js/festividades.js" data-sitio="Radio Tutuven" defer></script>
 *
 * Atributos opcionales del <script>:
 *   data-sitio="Nombre"           firma del mensaje ("les desea Nombre")
 *   data-excluir="halloween,..."  ids de festividades que este sitio no quiere
 *   data-esquinas="abajo|arriba|off"   dónde van los adornos de las esquinas
 *   data-guirnalda="on|off"       guirnalda superior (luces, banderines…)
 *
 * Parámetros de URL para probar:  ?festivo=navidad   ?festivo=off
 */
(function () {
  'use strict';
  if (window.__festividades) return;

  var script = document.currentScript || document.querySelector('script[src*="festividades"]');
  var attr = function (name, def) {
    var v = script && script.getAttribute('data-' + name);
    return v == null || v === '' ? def : v;
  };
  var params = new URLSearchParams(location.search);
  var forzado = (params.get('festivo') || '').toLowerCase();
  if (forzado === 'off') return;

  var SITIO = attr('sitio', '');
  var EXCLUIR = attr('excluir', '').split(',').map(function (s) { return s.trim().toLowerCase(); });
  var ESQUINAS = attr('esquinas', 'abajo');
  var GUIRNALDA = attr('guirnalda', 'on') !== 'off';
  var REDUCIR = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MOVIL = Math.min(window.innerWidth, window.innerHeight) < 600;

  // ---------- Fechas (hora de Chile) ----------
  function hoyChile() {
    try {
      var p = {};
      new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: 'numeric', day: 'numeric' })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
      if (p.year && p.month && p.day) return { y: p.year, m: p.month, d: p.day };
    } catch (e) { /* navegador sin Intl */ }
    var n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
  }
  var DIA = 86400000;
  function f(y, m, d) { return Date.UTC(y, m - 1, d) / DIA; }
  function domingoN(y, m, n) {
    var primero = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    return f(y, m, 1 + ((7 - primero) % 7) + 7 * (n - 1));
  }
  function pascua(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
      g = Math.floor((b + 8) / 25), h = (19 * a + b - d - Math.floor((b - g + 1) / 3) + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7,
      m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31),
      dia = ((h + l - 7 * m + 114) % 31) + 1;
    return f(y, mes, dia);
  }

  // ---------- Íconos SVG ----------
  var BANDERA = '<svg class="fx-flag" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#d52b1e"/>' +
    '<rect width="30" height="10" fill="#fff"/><rect width="10" height="10" fill="#0039a6"/>' +
    '<polygon fill="#fff" points="5,2.4 5.59,4.19 7.47,4.2 5.95,5.31 6.53,7.1 5,6 3.47,7.1 4.05,5.31 2.53,4.2 4.41,4.19"/></svg>';
  var VOLANTIN = '<svg viewBox="0 0 60 110" width="60" height="110" aria-hidden="true">' +
    '<polygon points="30,0 60,32 30,64 0,32" fill="#d52b1e"/><polygon points="30,0 60,32 30,32" fill="#fff"/>' +
    '<polygon points="0,32 30,32 30,64" fill="#0039a6"/><line x1="30" y1="0" x2="30" y2="64" stroke="#333" stroke-width="1"/>' +
    '<line x1="0" y1="32" x2="60" y2="32" stroke="#333" stroke-width="1"/>' +
    '<path d="M30 64 q-8 12 0 22 t0 22" stroke="#f5c518" stroke-width="3" fill="none"/></svg>';

  // ---------- Catálogo de festividades ----------
  // rango(y) -> [inicio, fin] en días UTC (ambos inclusive). La primera que calce gana.
  var FIESTAS = [
    {
      id: 'navidad', nombre: 'Navidad',
      rango: function (y) { return [f(y, 12, 20), f(y, 12, 26)]; },
      mensaje: '🎄 ¡Feliz Navidad!', colores: ['#b3001b', '#0b6623'],
      particulas: [{ tipo: 'nieve', cantidad: 90 }, { tipo: 'emoji', emojis: ['❄️'], cantidad: 10, tam: [14, 22] }],
      guirnalda: 'luces', esquinas: ['🎄', '🎁🎄'], volador: 'trineo'
    },
    {
      id: 'anonuevo', nombre: 'Año Nuevo',
      rango: function (y) { return [f(y, 12, 30), f(y + 1, 1, 2)]; },
      mensaje: function (hoy) { return '🎆 ¡Feliz Año Nuevo ' + (hoy.m === 12 ? hoy.y + 1 : hoy.y) + '!'; },
      colores: ['#1a1446', '#b8860b'],
      fuegos: true,
      particulas: [{ tipo: 'confeti', cantidad: 45, colores: ['#ffd700', '#fff4b0', '#c0c0c0', '#ff4d6d', '#4dd2ff'] }],
      guirnalda: 'dorada', esquinas: ['🥂', '🍾'], volador: null
    },
    {
      id: 'sanvalentin', nombre: 'San Valentín',
      rango: function (y) { return [f(y, 2, 13), f(y, 2, 15)]; },
      mensaje: '💘 ¡Feliz Día del Amor y la Amistad!', colores: ['#c2185b', '#ff6f91'],
      particulas: [{ tipo: 'emoji', emojis: ['❤️', '💕', '💖', '🌹'], cantidad: 28, tam: [16, 30] }],
      guirnalda: 'corazones', esquinas: ['💘', '💝'], volador: null
    },
    {
      id: 'pascua', nombre: 'Semana Santa',
      rango: function (y) { var p = pascua(y); return [p - 2, p + 1]; },
      mensaje: '🐣 ¡Felices Pascuas de Resurrección!', colores: ['#7e57c2', '#f8bbd0'],
      particulas: [{ tipo: 'huevo', cantidad: 26, colores: ['#f8bbd0', '#b3e5fc', '#fff59d', '#c8e6c9', '#d1c4e9'] }],
      guirnalda: 'pastel', esquinas: ['🐰', '🐣🌷'], volador: null
    },
    {
      id: 'trabajador', nombre: 'Día del Trabajador',
      rango: function (y) { return [f(y, 4, 30), f(y, 5, 1)]; },
      mensaje: '💪 ¡Feliz Día del Trabajador y la Trabajadora!', colores: ['#c62828', '#37474f'],
      particulas: [{ tipo: 'confeti', cantidad: 30, colores: ['#c62828', '#ffffff', '#ffb300'] }],
      guirnalda: null, esquinas: ['🛠️', '👷'], volador: null
    },
    {
      id: 'madre', nombre: 'Día de la Madre',
      rango: function (y) { var d = domingoN(y, 5, 2); return [d - 2, d]; },
      mensaje: '💐 ¡Feliz Día de la Mamá!', colores: ['#d81b60', '#f48fb1'],
      particulas: [{ tipo: 'petalo', cantidad: 45, colores: ['#f8bbd0', '#f48fb1', '#ec407a', '#fff0f5'] },
        { tipo: 'emoji', emojis: ['🌷', '🌸', '💗'], cantidad: 10, tam: [16, 26] }],
      guirnalda: 'corazones', esquinas: ['💐', '🌷💗'], volador: null
    },
    {
      id: 'glorias', nombre: 'Glorias Navales',
      rango: function (y) { return [f(y, 5, 20), f(y, 5, 21)]; },
      mensaje: '⚓ 21 de Mayo · Día de las Glorias Navales', colores: ['#0d2b5e', '#1565c0'],
      particulas: [{ tipo: 'confeti', cantidad: 25, colores: ['#0039a6', '#ffffff', '#d52b1e'] }],
      guirnalda: 'chile', esquinas: ['⚓', '⛵'], volador: 'barco'
    },
    {
      id: 'padre', nombre: 'Día del Padre',
      rango: function (y) { var d = domingoN(y, 6, 3); return [d - 2, d]; },
      mensaje: '👔 ¡Feliz Día del Papá!', colores: ['#1565c0', '#263238'],
      particulas: [{ tipo: 'emoji', emojis: ['💙', '⭐', '🏆'], cantidad: 18, tam: [14, 24] }],
      guirnalda: null, esquinas: ['👔', '🏆'], volador: null
    },
    {
      id: 'pueblos', nombre: 'Día de los Pueblos Originarios',
      rango: function (y) { return [f(y, 6, 20), f(y, 6, 24)]; },
      mensaje: '☀️ We Tripantu · Día Nacional de los Pueblos Originarios', colores: ['#6d1b1b', '#1b3a6d'],
      particulas: [{ tipo: 'estrella', cantidad: 40, colores: ['#ffd54f', '#ffffff', '#90caf9'] }],
      guirnalda: 'guarda', esquinas: ['☀️', '🌾'], volador: null
    },
    {
      id: 'carmen', nombre: 'Virgen del Carmen',
      rango: function (y) { return [f(y, 7, 15), f(y, 7, 17)]; },
      mensaje: '🌹 Día de la Virgen del Carmen · ¡Feliz día a todas las Cármenes!', colores: ['#5d4037', '#1e3a8a'],
      particulas: [{ tipo: 'petalo', cantidad: 35, colores: ['#c62828', '#e57373', '#ffffff', '#ffcdd2'] },
        { tipo: 'estrella', cantidad: 20, colores: ['#ffd54f', '#ffffff'] }],
      guirnalda: 'chile', esquinas: ['🌹', '🕯️🌹'], volador: null
    },
    {
      id: 'nino', nombre: 'Día del Niño',
      rango: function (y) { var d = domingoN(y, 8, 2); return [d - 2, d]; },
      mensaje: '🎈 ¡Feliz Día del Niño y la Niña!', colores: ['#ff6f00', '#00897b'],
      particulas: [{ tipo: 'emoji', emojis: ['🎈'], cantidad: 14, tam: [26, 40], sube: true },
        { tipo: 'confeti', cantidad: 40, colores: ['#ff4081', '#ffeb3b', '#00e5ff', '#76ff03', '#ff9100'] }],
      guirnalda: 'colores', esquinas: ['🧸', '🎈🎁'], volador: null
    },
    {
      id: 'fiestaspatrias', nombre: 'Fiestas Patrias',
      rango: function (y) { return [f(y, 9, 15), f(y, 9, 20)]; },
      mensaje: BANDERA + ' ¡Felices Fiestas Patrias! ¡Viva Chile!', colores: ['#0039a6', '#d52b1e'],
      particulas: [{ tipo: 'confeti', cantidad: 55, colores: ['#d52b1e', '#ffffff', '#0039a6'] }],
      guirnalda: 'chile', esquinas: ['bandera', '🥟🍷'], volador: 'volantin'
    },
    {
      id: 'halloween', nombre: 'Halloween',
      rango: function (y) { return [f(y, 10, 30), f(y, 11, 1)]; },
      mensaje: '🎃 ¡Feliz Halloween!', colores: ['#e65100', '#212121'],
      particulas: [{ tipo: 'emoji', emojis: ['🍂', '🍁'], cantidad: 22, tam: [16, 26] }],
      guirnalda: 'halloween', esquinas: ['🎃', '👻'], volador: 'murcielagos'
    }
  ];

  function fiestaDeHoy(h) {
    if (!h && forzado) {
      for (var i = 0; i < FIESTAS.length; i++) if (FIESTAS[i].id === forzado) return FIESTAS[i];
      return null;
    }
    h = h || hoyChile();
    var t = f(h.y, h.m, h.d);
    for (var j = 0; j < FIESTAS.length; j++) {
      var F = FIESTAS[j];
      if (EXCLUIR.indexOf(F.id) >= 0) continue;
      for (var dy = -1; dy <= 0; dy++) {
        var r = F.rango(h.y + dy);
        if (t >= r[0] && t <= r[1]) return F;
      }
    }
    return null;
  }

  // ---------- Estilos ----------
  var CSS = [
    '#fx-root{position:fixed;inset:0;pointer-events:none;z-index:99990;overflow:hidden;font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif}',
    '#fx-root canvas{position:absolute;inset:0;width:100%;height:100%}',
    '.fx-guirnalda{position:absolute;top:0;left:0;right:0;height:34px;display:flex;justify-content:space-around;align-items:flex-start}',
    '.fx-guirnalda:before{content:"";position:absolute;top:4px;left:-2%;right:-2%;height:14px;border-bottom:2px solid rgba(40,40,40,.55);border-radius:0 0 50% 50%/0 0 100% 100%}',
    '.fx-bombilla{position:relative;margin-top:14px;width:10px;height:16px;border-radius:50% 50% 45% 45%;animation:fx-brillo 1.6s ease-in-out infinite}',
    '.fx-bombilla:before{content:"";position:absolute;top:-5px;left:2px;width:6px;height:6px;background:#444;border-radius:2px}',
    '@keyframes fx-brillo{0%,100%{opacity:1;filter:brightness(1.25)}50%{opacity:.35;filter:brightness(.7)}}',
    '.fx-banderin{margin-top:6px;width:24px;height:30px;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top center;animation:fx-mecer 3s ease-in-out infinite;box-shadow:inset 0 -6px 8px rgba(0,0,0,.12)}',
    '.fx-banderin-emoji{margin-top:8px;font-size:18px;line-height:1;transform-origin:top center;animation:fx-mecer 3s ease-in-out infinite}',
    '@keyframes fx-mecer{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}',
    '.fx-esquina{position:absolute;font-size:56px;line-height:1;filter:drop-shadow(0 3px 6px rgba(0,0,0,.35));animation:fx-balanceo 4s ease-in-out infinite;transform-origin:bottom center}',
    '.fx-esquina.izq{left:10px}.fx-esquina.der{right:10px;animation-delay:-2s}',
    '.fx-esquina.abajo{bottom:8px}.fx-esquina.arriba{top:40px}',
    '.fx-esquina .fx-flag{width:64px;height:auto;display:block;transform-origin:left center;animation:fx-ondear 2.4s ease-in-out infinite;border-radius:2px;box-shadow:0 2px 6px rgba(0,0,0,.3)}',
    '.fx-esquina.fx-con-asta{height:96px;padding-left:6px;animation:none}',
    '.fx-asta{position:absolute;left:0;top:-4px;bottom:0;width:4px;background:linear-gradient(90deg,#eee,#888);border-radius:2px}',
    '@keyframes fx-ondear{0%,100%{transform:skewY(0) scaleX(1)}25%{transform:skewY(3deg) scaleX(.96)}75%{transform:skewY(-3deg) scaleX(.98)}}',
    '@keyframes fx-balanceo{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}',
    '.fx-volador{position:absolute;left:0;top:0;white-space:nowrap;will-change:transform;font-size:42px;line-height:1;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))}',
    '.fx-trineo span{display:inline-block;animation:fx-galope .6s ease-in-out infinite alternate}',
    '.fx-trineo span:nth-child(2){animation-delay:.15s}.fx-trineo span:nth-child(3){animation-delay:.3s}',
    '.fx-trineo .fx-santa{position:relative}.fx-trineo .fx-santa i{position:absolute;left:.12em;top:-.5em;font-size:.8em;font-style:normal}',
    '.fx-trineo .fx-chispas{font-size:.55em;opacity:.9;vertical-align:middle}',
    '@keyframes fx-galope{from{transform:translateY(-4px)}to{transform:translateY(4px)}}',
    '.fx-banner{position:fixed;left:50%;top:84px;transform:translate(-50%,-20px);opacity:0;pointer-events:auto;z-index:99991;',
    'display:flex;align-items:center;gap:10px;max-width:min(92vw,640px);padding:10px 14px 10px 18px;border-radius:999px;color:#fff;',
    'font:600 15px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);transition:opacity .6s,transform .6s}',
    '.fx-banner.visible{opacity:1;transform:translate(-50%,0)}',
    '.fx-banner small{display:block;font-weight:400;font-size:12px;opacity:.9}',
    '.fx-banner .fx-flag{width:24px;height:auto;vertical-align:-3px;border-radius:2px}',
    '.fx-banner button{all:unset;cursor:pointer;width:24px;height:24px;flex:none;text-align:center;line-height:24px;border-radius:50%;background:rgba(255,255,255,.2);font-size:16px}',
    '.fx-banner button:hover{background:rgba(255,255,255,.35)}',
    '@media (max-width:600px){.fx-esquina{font-size:38px}.fx-esquina .fx-flag{width:44px}.fx-esquina.fx-con-asta{height:70px}.fx-volador{font-size:30px}.fx-banner{font-size:13px;top:76px}}'
  ].join('');

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  // ---------- Guirnalda superior ----------
  function guirnalda(root, tipo) {
    if (!GUIRNALDA || !tipo) return;
    var g = el('div', 'fx-guirnalda');
    var n = Math.max(8, Math.round(window.innerWidth / (tipo === 'luces' ? 46 : 40)));
    var paletas = {
      luces: ['#ff3b3b', '#ffd400', '#2ecc40', '#29b6f6', '#ff66c4'],
      dorada: ['#ffd700', '#c0c0c0', '#fff4b0'],
      chile: ['#d52b1e', '#ffffff', '#0039a6'],
      pastel: ['#f8bbd0', '#b3e5fc', '#fff59d', '#c8e6c9'],
      colores: ['#ff4081', '#ffeb3b', '#00e5ff', '#76ff03', '#ff9100'],
      guarda: ['#b71c1c', '#111111', '#ffffff', '#1a237e']
    };
    for (var i = 0; i < n; i++) {
      var item;
      if (tipo === 'luces' || tipo === 'dorada') {
        item = el('span', 'fx-bombilla');
        var c = paletas[tipo][i % paletas[tipo].length];
        item.style.background = c;
        item.style.boxShadow = '0 0 10px 2px ' + c;
        item.style.animationDelay = (i % 2 ? -0.8 : 0) + 's';
      } else if (tipo === 'corazones' || tipo === 'halloween') {
        item = el('span', 'fx-banderin-emoji', tipo === 'halloween' ? (i % 2 ? '🦇' : '🎃') : (i % 2 ? '💗' : '❤️'));
        item.style.animationDelay = (-i * 0.37) + 's';
      } else {
        item = el('span', 'fx-banderin');
        item.style.background = paletas[tipo][i % paletas[tipo].length];
        item.style.animationDelay = (-i * 0.37) + 's';
        if (paletas[tipo][i % paletas[tipo].length] === '#ffffff') item.style.outline = '1px solid rgba(0,0,0,.08)';
      }
      g.appendChild(item);
    }
    root.appendChild(g);
  }

  // ---------- Esquinas ----------
  function esquinas(root, F) {
    if (ESQUINAS === 'off' || !F.esquinas) return;
    ['izq', 'der'].forEach(function (lado, i) {
      var contenido = F.esquinas[i];
      if (!contenido) return;
      var e = el('div', 'fx-esquina ' + lado + ' ' + ESQUINAS);
      if (contenido === 'bandera') {
        e.classList.add('fx-con-asta');
        e.innerHTML = '<span class="fx-asta"></span>' + BANDERA;
      } else {
        e.textContent = contenido;
      }
      root.appendChild(e);
    });
  }

  // ---------- Voladores (trineo, volantín, murciélagos, barco) ----------
  function volador(root, tipo) {
    if (!tipo || REDUCIR) return;
    var html = {
      trineo: '<span>🦌</span><span>🦌</span><span class="fx-santa">🛷<i>🎅</i></span><span class="fx-chispas">✨✨</span>',
      volantin: VOLANTIN,
      murcielagos: '🦇&nbsp;&nbsp;🦇<br>&nbsp;&nbsp;&nbsp;🦇',
      barco: '⛵'
    }[tipo];
    var v = el('div', 'fx-volador' + (tipo === 'trineo' ? ' fx-trineo' : ''), html);
    v.style.visibility = 'hidden';
    root.appendChild(v);

    function vuelo() {
      var W = window.innerWidth, H = window.innerHeight, w = v.offsetWidth || 200;
      var deIzq = tipo === 'volantin' || tipo === 'barco';
      var y0 = rnd(0.08, 0.22) * H, y1 = rnd(0.06, 0.3) * H;
      var x0 = deIzq ? -w - 20 : W + 20, x1 = deIzq ? W + 20 : -w - 20;
      var dur = tipo === 'volantin' ? rnd(16000, 22000) : rnd(9000, 13000);
      var t0 = null;
      v.style.visibility = 'visible';
      function paso(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur);
        var x = x0 + (x1 - x0) * p;
        var y = y0 + (y1 - y0) * p + Math.sin(p * Math.PI * (tipo === 'volantin' ? 6 : 3)) * (tipo === 'volantin' ? 40 : 18);
        var rot = tipo === 'volantin' ? Math.sin(p * Math.PI * 8) * 12 : 0;
        v.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + rot + 'deg)';
        if (p < 1) requestAnimationFrame(paso);
        else { v.style.visibility = 'hidden'; setTimeout(vuelo, rnd(18000, 32000)); }
      }
      requestAnimationFrame(paso);
    }
    setTimeout(vuelo, 2500);
  }

  // ---------- Partículas en canvas ----------
  function sprite(emoji, size) {
    var c = document.createElement('canvas');
    c.width = c.height = size * 1.4;
    var x = c.getContext('2d');
    x.font = size + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(emoji, c.width / 2, c.height / 2 + size * 0.06);
    return c;
  }

  function lienzo(root) {
    var c = document.createElement('canvas');
    root.insertBefore(c, root.firstChild);
    var ctx = c.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    function ajustar() {
      c.width = window.innerWidth * dpr;
      c.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ajustar();
    window.addEventListener('resize', ajustar);
    return ctx;
  }

  function crearParticulas(specs) {
    var lista = [], W = window.innerWidth, H = window.innerHeight, factor = MOVIL ? 0.5 : 1;
    specs.forEach(function (s) {
      var sprites = s.emojis ? s.emojis.map(function (e) { return sprite(e, 48); }) : null;
      var n = Math.round(s.cantidad * factor);
      for (var i = 0; i < n; i++) {
        var tam = s.tam || { nieve: [2, 5], confeti: [8, 14], petalo: [8, 14], huevo: [12, 20], estrella: [2, 4] }[s.tipo] || [10, 20];
        lista.push({
          s: s, img: sprites ? pick(sprites) : null,
          color: s.colores ? pick(s.colores) : '#fff',
          x: rnd(0, W), y: rnd(-H, H), r: rnd(tam[0], tam[1]),
          vy: (s.sube ? -1 : 1) * rnd(s.tipo === 'nieve' ? 0.4 : 0.6, s.tipo === 'nieve' ? 1.3 : 1.8),
          fase: rnd(0, Math.PI * 2), amp: rnd(0.3, 1.2), ang: rnd(0, 360), vang: rnd(-3, 3),
          tw: rnd(0, Math.PI * 2)
        });
      }
    });
    return lista;
  }

  function dibujarParticula(ctx, p, t) {
    var tipo = p.s.tipo;
    ctx.save();
    ctx.translate(p.x, p.y);
    if (tipo === 'nieve') {
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#fff';
      ctx.shadowColor = 'rgba(60,100,170,.8)';
      ctx.shadowBlur = 3;
      ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
    } else if (tipo === 'emoji') {
      ctx.rotate(Math.sin(p.fase) * 0.4);
      ctx.drawImage(p.img, -p.r * 0.7, -p.r * 0.7, p.r * 1.4, p.r * 1.4);
    } else if (tipo === 'confeti') {
      ctx.rotate(p.ang * Math.PI / 180);
      ctx.scale(1, Math.cos(p.fase * 2));
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      if (p.color === '#ffffff') { ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.strokeRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); }
    } else if (tipo === 'petalo') {
      ctx.rotate(p.ang * Math.PI / 180);
      ctx.scale(1, Math.abs(Math.cos(p.fase)) * 0.6 + 0.4);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    } else if (tipo === 'huevo') {
      ctx.rotate(Math.sin(p.fase) * 0.5);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, 0, p.r * 0.72, p.r, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-p.r * 0.7, -p.r * 0.15);
      for (var k = 0; k <= 4; k++) ctx.lineTo((k * 0.35 - 0.7) * p.r, (k % 2 ? 0.05 : -0.3) * p.r);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-p.r * 0.7, p.r * 0.3); ctx.lineTo(p.r * 0.7, p.r * 0.3); ctx.stroke();
    } else if (tipo === 'estrella') {
      ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(t / 600 + p.tw));
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color; ctx.shadowBlur = 8;
      ctx.beginPath();
      for (var j = 0; j < 8; j++) {
        var rr = j % 2 ? p.r * 0.35 : p.r * 1.6, a = j * Math.PI / 4;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // ---------- Fuegos artificiales ----------
  function fuegos() {
    var cohetes = [], chispas = [], proximo = 0;
    var cols = ['#ffd700', '#ff4d6d', '#4dd2ff', '#7CFC00', '#ff9f1c', '#ffffff', '#c77dff'];
    return function (ctx, t, W, H) {
      if (t > proximo) {
        cohetes.push({ x: rnd(W * 0.1, W * 0.9), y: H + 10, vy: -rnd(9, 13), tope: rnd(H * 0.12, H * 0.45), c: pick(cols) });
        proximo = t + rnd(700, 1600) * (MOVIL ? 1.5 : 1);
      }
      ctx.globalCompositeOperation = 'lighter';
      for (var i = cohetes.length - 1; i >= 0; i--) {
        var r = cohetes[i];
        r.y += r.vy; r.vy *= 0.985;
        ctx.fillStyle = r.c;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(r.x - 1.5, r.y, 3, 10);
        if (r.y <= r.tope || r.vy > -2) {
          var n = MOVIL ? 50 : 90, doble = Math.random() < 0.35 ? pick(cols) : null;
          for (var k = 0; k < n; k++) {
            var a = Math.PI * 2 * k / n, v = rnd(2, 5.5);
            chispas.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, c: doble && k % 2 ? doble : r.c });
          }
          cohetes.splice(i, 1);
        }
      }
      for (var j = chispas.length - 1; j >= 0; j--) {
        var s = chispas[j];
        s.px = s.x; s.py = s.y;
        s.vx *= 0.975; s.vy = s.vy * 0.975 + 0.06;
        s.x += s.vx; s.y += s.vy;
        s.vida -= 0.011;
        if (s.vida <= 0) { chispas.splice(j, 1); continue; }
        ctx.globalAlpha = Math.min(1, s.vida * 1.4);
        ctx.strokeStyle = s.c;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.px - s.vx * 3, s.py - s.vy * 3); ctx.lineTo(s.x, s.y); ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };
  }

  function animar(root, F) {
    if (REDUCIR || (!F.particulas && !F.fuegos)) return;
    var ctx = lienzo(root);
    var parts = crearParticulas(F.particulas || []);
    var fx = F.fuegos ? fuegos() : null;
    var ultimo = 0;
    function cuadro(t) {
      requestAnimationFrame(cuadro);
      if (document.hidden) return;
      var dt = Math.min(3, ultimo ? (t - ultimo) / 16.7 : 1);
      ultimo = t;
      var W = window.innerWidth, H = window.innerHeight;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.fase += 0.02 * dt;
        p.ang += p.vang * dt;
        p.y += p.vy * dt;
        p.x += Math.sin(p.fase) * p.amp * dt * (p.s.tipo === 'nieve' ? 0.6 : 1);
        if (!p.s.sube && p.y > H + 30) { p.y = -30; p.x = rnd(0, W); }
        if (p.s.sube && p.y < -60) { p.y = H + 60; p.x = rnd(0, W); }
        if (p.x > W + 30) p.x = -30; else if (p.x < -30) p.x = W + 30;
        dibujarParticula(ctx, p, t);
      }
      if (fx) fx(ctx, t, W, H);
    }
    requestAnimationFrame(cuadro);
  }

  // ---------- Mensaje ----------
  function banner(F) {
    var h = hoyChile();
    var clave = 'fx-visto-' + F.id + '-' + h.y;
    try { if (!forzado && sessionStorage.getItem(clave)) return; } catch (e) { /* modo privado */ }
    var texto = typeof F.mensaje === 'function' ? F.mensaje(h) : F.mensaje;
    var b = el('div', 'fx-banner',
      '<div>' + texto + (SITIO ? '<small>Les desea ' + SITIO.replace(/[<>&"]/g, '') + '</small>' : '') + '</div>' +
      '<button type="button" aria-label="Cerrar">×</button>');
    b.setAttribute('role', 'status');
    b.style.background = 'linear-gradient(135deg,' + F.colores[0] + ',' + F.colores[1] + ')';
    document.body.appendChild(b);
    function cerrar() {
      b.classList.remove('visible');
      setTimeout(function () { b.remove(); }, 700);
      try { sessionStorage.setItem(clave, '1'); } catch (e) { /* modo privado */ }
    }
    b.querySelector('button').addEventListener('click', cerrar);
    setTimeout(function () { b.classList.add('visible'); }, 1200);
    setTimeout(cerrar, 11000);
  }

  // ---------- Arranque ----------
  function iniciar() {
    var F = fiestaDeHoy();
    window.__festividades = {
      activa: F ? F.id : null,
      lista: FIESTAS.map(function (x) { return x.id; }),
      para: function (y, m, d) { var x = fiestaDeHoy({ y: y, m: m, d: d }); return x ? x.id : null; }
    };
    if (!F) return;
    var st = el('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    var root = el('div');
    root.id = 'fx-root';
    root.setAttribute('aria-hidden', 'true');
    root.dataset.festividad = F.id;
    document.body.appendChild(root);
    document.documentElement.classList.add('festividad-' + F.id);
    guirnalda(root, F.guirnalda);
    esquinas(root, F);
    volador(root, F.volador);
    animar(root, F);
    banner(F);
  }

  window.__festividades = { activa: null };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();

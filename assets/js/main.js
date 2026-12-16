/* ============================================================
   Taberna La Pepa — landing de franquicias
   Dos cosas: la barra fija de abajo y el envio del formulario.
   Sin dependencias ni build.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Barra fija ----------
     Aparece cuando la portada ya se ha pasado: antes estorba, porque los
     botones del hero hacen lo mismo. */
  var barra = document.getElementById('barra');
  var hero = document.querySelector('.hero');
  if (barra && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entradas) {
      barra.hidden = entradas[0].isIntersecting;
    }, { rootMargin: '-60px 0px 0px 0px' }).observe(hero);
  }

  /* ---------- Videos de fondo de cada formato ----------
     Van sin "autoplay" a proposito: son cinco videos y, con autoplay, el
     navegador los descargaria todos nada mas abrir la pagina. Aqui cada uno
     arranca cuando su tarjeta esta a punto de verse y se para al salir, asi
     que quien no baje hasta ahi no se descarga nada. Sin JS o con el video
     roto queda el poster, que es lo que pinta el propio <video>. */
  var videos = document.querySelectorAll('.dia-video');
  var quietos = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (videos.length && 'IntersectionObserver' in window && !quietos.matches) {
    var miron = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          /* play() devuelve una promesa que falla, por ejemplo, si el sistema
             esta en ahorro de energia. No pasa nada: se queda el poster. */
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { rootMargin: '200px 0px' });
    Array.prototype.forEach.call(videos, function (v) { miron.observe(v); });
  }

  /* ---------- Visor de la galeria ----------
     Mismo comportamiento que el de las landings de Smart (cerrar con la X,
     el fondo o Escape; flechas y teclas para moverse; foco atrapado dentro),
     con una diferencia: alli la galeria es una sola lista y aqui cada
     casilla abre solo las fotos de su carpeta.

     Las rutas se calculan a partir del grupo y del numero de fotos, asi que
     no hay que repetir una lista aqui y en el HTML. Nada de esto se descarga
     hasta que alguien abre el visor. */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbAntes = document.getElementById('lbPrev');
  var lbLuego = document.getElementById('lbNext');
  var lbCerrar = document.getElementById('lbClose');
  var botones = document.querySelectorAll('.g-abrir');
  /* Al reordenar una galeria, un archivo cambia de contenido sin cambiar
     de nombre; esta version evita que el navegador saque la foto vieja de
     la cache. Subirla cada vez que se reordenen o reemplacen fotos. */
  var VER_FOTOS = '20261216b';

  if (lb && lbImg && botones.length) {
    var fotos = [];      /* rutas del grupo abierto */
    var titulo = '';
    var actual = 0;
    var volverA = null;  /* a donde devolver el foco al cerrar */

    function trampaTab(e) {
      var f = lb.querySelectorAll('button:not([hidden])');
      if (!f.length) return;
      var primero = f[0], ultimo = f[f.length - 1];
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
    }

    function muestra(i) {
      actual = (i + fotos.length) % fotos.length;
      lbImg.setAttribute('src', fotos[actual]);
      lbImg.setAttribute('alt', fotos.length > 1
        ? titulo + ' — foto ' + (actual + 1) + ' de ' + fotos.length
        : titulo);
    }

    function abre(boton) {
      var grupo = boton.getAttribute('data-grupo');
      var cuantas = parseInt(boton.getAttribute('data-fotos'), 10) || 1;
      titulo = boton.getAttribute('data-titulo') || '';
      fotos = [];
      for (var i = 1; i <= cuantas; i++) {
        fotos.push('assets/img/lb-' + grupo + '-' + (i < 10 ? '0' : '') + i +
                   '.webp?v=' + VER_FOTOS);
      }
      /* Un grupo de una sola foto no necesita flechas. */
      lbAntes.hidden = lbLuego.hidden = fotos.length < 2;
      volverA = boton;
      muestra(0);
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.classList.add('visor-abierto');
      lbCerrar.focus();
    }

    function cierra() {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('visor-abierto');
      /* Se vacia para que no se quede la foto cargada de fondo. */
      lbImg.setAttribute('src', '');
      if (volverA && volverA.focus) volverA.focus();
    }

    Array.prototype.forEach.call(botones, function (b) {
      b.addEventListener('click', function () { abre(b); });
    });
    lbCerrar.addEventListener('click', cierra);
    lbAntes.addEventListener('click', function (e) { e.stopPropagation(); muestra(actual - 1); });
    lbLuego.addEventListener('click', function (e) { e.stopPropagation(); muestra(actual + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) cierra(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') cierra();
      else if (e.key === 'ArrowLeft' && fotos.length > 1) muestra(actual - 1);
      else if (e.key === 'ArrowRight' && fotos.length > 1) muestra(actual + 1);
      else if (e.key === 'Tab') trampaTab(e);
    });
  }

  /* ---------- Formulario ----------
     PENDIENTE: de momento abre el correo del visitante con los datos ya
     escritos. Cuando haya backend (o un webhook del CRM), se sustituye este
     bloque por un fetch y se deja el correo como respaldo, igual que en los
     otros sitios.

     Por ahora los leads van solo a Smart. Cuando el cliente confirme su
     buzon, se añade 'info@tabernalapepa.es' a la lista (el mailto admite
     varias direcciones separadas por comas). */
  var CORREO = 'marketing@smartswfl.com';

  var form = document.getElementById('formFranquicia');
  var error = document.getElementById('formError');
  var ok = document.getElementById('formOk');
  if (!form) return;

  var ETIQUETAS = {
    nombre: 'Nombre y apellidos',
    email: 'Correo electronico',
    telefono: 'Telefono',
    ciudad: 'Ciudad y pais',
    proyecto: 'Su proyecto'
  };

  function avisar(mensaje, campo) {
    if (error) {
      error.textContent = mensaje;
      error.hidden = false;
    }
    if (campo) {
      campo.focus();
      campo.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (error) error.hidden = true;

    /* Validamos a mano para poder avisar en castellano y en un solo sitio,
       en vez de depender del mensaje que ponga cada navegador. */
    var obligatorios = ['nombre', 'email', 'telefono', 'ciudad'];
    for (var i = 0; i < obligatorios.length; i++) {
      var campo = form.elements[obligatorios[i]];
      if (!campo.value.trim()) {
        return avisar('Falta rellenar: ' + ETIQUETAS[obligatorios[i]] + '.', campo);
      }
    }
    var email = form.elements.email;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
      return avisar('Revisa el correo electronico: no parece una direccion valida.', email);
    }
    var privacidad = form.elements.privacidad;
    if (!privacidad.checked) {
      return avisar('Para poder escribirte necesitamos que aceptes la politica de privacidad.', privacidad);
    }

    var lineas = [];
    Object.keys(ETIQUETAS).forEach(function (nombre) {
      var campo = form.elements[nombre];
      if (campo && campo.value.trim()) {
        lineas.push(ETIQUETAS[nombre] + ': ' + campo.value.trim());
      }
    });
    lineas.push('Acepta la politica de privacidad: si');
    lineas.push('Enviado desde: ' + location.href);

    window.location.href = 'mailto:' + CORREO +
      '?subject=' + encodeURIComponent('Solicitud de informacion - Franquicia La Pepa') +
      '&body=' + encodeURIComponent(lineas.join('\n'));

    if (ok) {
      ok.hidden = false;
      ok.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    /* Aviso para el contador (abajo del todo). Va por evento y no por
       llamada directa para que el formulario no dependa de el: si el
       bloque del contador no esta, aqui no pasa nada. */
    try {
      form.dispatchEvent(new CustomEvent('lapepa:enviado'));
    } catch (e) { /* el contador nunca debe romper el envio */ }

    form.reset();
  });
})();


/* ============================================================
   Contador de la landing
   Reporta al Worker de Smart Kitchens (/api/ev), que es donde esta la
   base de datos y el panel: https://www.smartkitchensandclosets.com/statistics
   (seccion "Taberna La Pepa"). Si algun dia La Pepa tiene Worker propio,
   solo hay que cambiar ENDPOINT.

   Eventos:
     view      alguien abre la pagina
     play      le da al play del video de presentacion
     form-ini  escribe en el primer campo del formulario
     form      lo envia y pasa la validacion
     red-ig    click en el boton de Instagram
     red-tt    click en el boton de TikTok
     mapa      abre el mapa (el enlace de la direccion o el incrustado)

   Todos menos view se mandan una sola vez por visita: interesa cuanta gente
   hace cada cosa, no cuantas veces le da la misma persona.

   El id del visitante es aleatorio y vive solo en este navegador: sirve
   para no contar diez veces a la misma persona, no identifica a nadie.
   ============================================================ */
(function () {
  'use strict';
  var SITIO = 'lapepa';
  var ENDPOINT = 'https://www.smartkitchensandclosets.com/api/ev';

  if (!navigator.sendBeacon) return;

  var id;
  try {
    id = localStorage.getItem('lapepa-vid');
    if (!id) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
         : String(Date.now()) + String(Math.random()).slice(2, 10);
      localStorage.setItem('lapepa-vid', id);
    }
  } catch (e) {
    id = String(Date.now()) + String(Math.random()).slice(2, 10);
  }

  function avisa(tipo) {
    try {
      var cuerpo = JSON.stringify({
        site: SITIO, type: tipo, visitor: id,
        ref: (document.referrer || '').slice(0, 160)
      });
      /* text/plain a proposito: evita el preflight de CORS, que sendBeacon no hace. */
      navigator.sendBeacon(ENDPOINT, new Blob([cuerpo], { type: 'text/plain;charset=UTF-8' }));
    } catch (e) { /* el contador nunca debe romper la pagina */ }
  }

  avisa('view');

  /* ---- Video de presentacion ----
     Solo el de la seccion del video. Los de fondo de las tarjetas tambien
     disparan 'play', pero los arranca el navegador solo, no una persona. */
  var video = document.querySelector('.video-pepa');
  if (video) {
    video.addEventListener('play', function () { avisa('play'); }, { once: true });
  }

  /* ---- Botones de redes ---- */
  var redes = document.querySelectorAll('.redes-botones a');
  Array.prototype.forEach.call(redes, function (a) {
    var cual = /tiktok/i.test(a.getAttribute('href')) ? 'red-tt' : 'red-ig';
    a.addEventListener('click', function () { avisa(cual); }, { once: true });
  });

  /* ---- Mapa ----
     Dos caminos y un solo contador. El enlace de la direccion es un click
     normal. Dentro del mapa incrustado no se puede escuchar nada: es de
     Google y va en otro origen. Lo que si se nota es que al pinchar en el
     el foco se va al iframe y la ventana pierde el foco; con esas dos cosas
     a la vez se sabe que la persona entro en el mapa. */
  var yaMapa = false;
  function avisaMapa() {
    if (yaMapa) return;
    yaMapa = true;
    avisa('mapa');
  }

  var enlaceMapa = document.querySelector('.pie-datos a[href*="maps"]');
  if (enlaceMapa) enlaceMapa.addEventListener('click', avisaMapa);

  var mapa = document.querySelector('.pie-mapa');
  if (mapa) {
    window.addEventListener('blur', function () {
      if (document.activeElement === mapa) avisaMapa();
    });
  }

  /* ---- Formulario ---- */
  var form = document.getElementById('formFranquicia');
  if (!form) return;

  /* once:true para contar una sola vez a quien empieza a rellenar. */
  form.addEventListener('input', function () { avisa('form-ini'); }, { once: true });
  form.addEventListener('lapepa:enviado', function () { avisa('form'); }, { once: true });
})();

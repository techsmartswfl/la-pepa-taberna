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

  /* ---------- Formulario ----------
     PENDIENTE: de momento abre el correo del visitante con los datos ya
     escritos. Cuando haya backend (o un webhook del CRM), se sustituye este
     bloque por un fetch y se deja el correo como respaldo, igual que en los
     otros sitios.

     OJO: esta direccion es una suposicion. Hay que confirmarla con el
     cliente antes de publicar, o los leads se pierden. */
  var CORREO = 'franquicias@tabernalapepa.es';

  var form = document.getElementById('formFranquicia');
  var error = document.getElementById('formError');
  var ok = document.getElementById('formOk');
  if (!form) return;

  var ETIQUETAS = {
    nombre: 'Nombre y apellidos',
    email: 'Correo electronico',
    telefono: 'Telefono',
    ciudad: 'Ciudad y pais',
    local: 'Dispone de local',
    experiencia: 'Experiencia en hosteleria',
    inversion: 'Inversion prevista',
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
    form.reset();
  });
})();

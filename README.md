# Landing de franquicias — Taberna La Pepa

Página única para captar franquiciados e inversores. Sitio estático, sin build:
se abre `index.html` en el navegador y ya.

```
landing/
├─ index.html              ← la página, con las 9 secciones del guion
├─ assets/
│  ├─ css/styles.css        ← todos los estilos
│  ├─ js/main.js            ← barra fija + envío del formulario
│  └─ img/                  ← logos (png + webp de cada uno)
└─ README.md
```

## Identidad: de dónde sale

No está inventada. Jimdo guarda la configuración del sitio en el HTML
(`window.__WEBSITE_PROPS__`), y de ahí salen los valores reales de
tabernalapepa.es:

| | |
|---|---|
| MainColor | `#a4999d` (malva) |
| SecondaryColor | `#d9c5c9` · Shade2 `#d9c9c5` |
| Texto | `#323335` · suave `#848586` |
| Fondo oscuro | `#4a3c37` (café, a petición del cliente) |
| Dorado | `#d49a44` (muestreado del logo de *Franquicias*) |
| Titulares | Poppins 600/700 |
| Cuerpo | Roboto 400/700 |
| Botones | negros, píldora |

**Los acentos van en dorado, no en rosa.** El `SecondaryColor` del sitio
(`#d9c5c9`) se quedó solo como fondo suave de tarjetas y formulario; la chapa
del vídeo y el trazo de rotulador de los titulares usan `--dorado: #d49a44`,
sacado del propio logo de *Franquicias* (sus tonos van de `#ae7830` a
`#e4a24e`). Con la tinta encima da **5,04:1**, así que vale también para
texto normal. Las palabras resaltadas dentro del texto (`.resalte`) usan el
café de las franjas con texto blanco: **10,4:1**.

**Una desviación deliberada:** su malva con texto blanco da **2,76:1** de
contraste, por debajo del mínimo de WCAG (4,5:1 texto normal, 3:1 grande). Como
los logos de los formatos solo existen en blanco y necesitan fondo oscuro, esas
secciones usan `--malva-fondo: #7d7175`, el mismo tono más profundo, que da
**4,68:1**. Si se prefiere fidelidad exacta a costa de legibilidad, se cambia
esa variable y listo.

**Texto corrido justificado.** Todos los párrafos de contenido van
`text-align:justify` con `hyphens:auto`: sin partir palabras, justificar en una
columna de móvil abre ríos de espacio entre palabras. Los títulos, los
`.kicker` y los campos del formulario se quedan sin justificar.

**La frase «¡Aquí la hostelería no es servir platos!» va en su propia línea**
(`.frase-suelta`) con `white-space:nowrap`, porque tiene que leerse de una
pieza. El tamaño es un `clamp()` atado al ancho de pantalla: medido, ocupa
251 px de los 265 disponibles a 320 de ancho, que es lo más estrecho que se ve.

## Estadísticas
La landing reporta al contador del Worker de Smart Kitchens (`/api/ev`), que es
donde están la base de datos y el panel: **https://www.smartkitchensandclosets.com/statistics**,
sección *Taberna La Pepa*. El código que los envía está al final de
`assets/js/main.js`; si algún día La Pepa tiene Worker propio, basta cambiar
`ENDPOINT`.

| Evento | Cuándo |
|---|---|
| `view` | alguien abre la página |
| `play` | le da al play del vídeo de presentación |
| `form-ini` | escribe en el primer campo del formulario |
| `form` | lo envía y pasa la validación |
| `red-ig` / `red-tt` | click en el botón de Instagram o de TikTok |
| `mapa` | abre el mapa |

Todos menos `view` se mandan **una sola vez por visita**: interesa cuánta gente
hace cada cosa, no cuántas veces le da la misma persona. El id del visitante es
aleatorio, vive en `localStorage` y no identifica a nadie.

**Lo del mapa tiene truco.** Dentro del iframe de Google no se puede escuchar
nada: es otro origen. Lo que sí se nota desde fuera es que al pinchar dentro el
foco pasa al iframe y la ventana pierde el suyo; con esas dos cosas a la vez se
deduce el click. El enlace de la dirección es un click normal y corriente. Los
dos caminos suman un único evento.

## Pendientes

- **Las fotos ya están puestas**, las cuatro de los sabores y las siete de la
  galería (53 en total contando las de los visores). Vienen en vertical 4:5, así que las casillas también lo son y no
  hay que recortarlas; solo la primera de la galería va apaisada (3:2) y a
  todo el ancho. Si se cambia alguna, mantener la proporción.
- **Al preparar una foto de galería hay dos cosas que vigilar**, y el script
  que las generó (`construir.py`, fuera del repo) las contempla:
  1. Varias originales traen **marco blanco**; se recorta automáticamente
     mientras la línea del borde sea casi toda blanca.
  2. Otras traen el **logo del formato quemado en la esquina de abajo**, donde
     va el rótulo. En Comedia, Duende y Sábados se recorta un 15 % por abajo
     para quitarlo. Si entra una foto nueva con logo abajo, hay que hacer lo
     mismo o chocará con el texto.
- **Cada casilla abre su propio visor** con las fotos de su carpeta: 19 en
  gastronomía, 8 en Las Cañas y en Sábados en Familia, 7 en Noches de
  Comedia, 6 en las sevillanas, 4 en Noches con Duende y 1 en Eventos. En
  Comedia las tres primeras son del mismo cómico, a propósito. El
  visor es el mismo de las landings de Smart. Las rutas se calculan en
  `main.js` a partir de `data-grupo` y `data-fotos` (`lb-<grupo>-NN.webp`),
  así que al añadir fotos basta con numerarlas seguidas y subir
  `data-fotos`. Ninguna se descarga hasta que se abre el visor.
- **Si se reordena una galería, sube `VER_FOTOS` en `main.js`.** Al cambiar
  el orden, un archivo se queda con el mismo nombre y otro contenido, y el
  navegador seguiría enseñando el de antes; esa constante va pegada a la URL
  (`...webp?v=20261216`) y lo evita. Lo mismo con las cuatro portadas de los
  sabores, que llevan su `?v=` a mano en el HTML.
- **Los postres van juntos al final de la galería de gastronomía** (de la 14
  a la 19). Si entran fotos nuevas de comida salada, van antes de la 14;
  si son de postre, detrás.
- **Vídeos de fondo.** La portada y las cinco tarjetas de formato llevan
  vídeo de fondo bajo un velo oscuro. Los cinco de las tarjetas no se
  descargan al abrir: `preload="none"` y sin `autoplay`; los arranca el
  `IntersectionObserver` de `main.js` cuando la tarjeta esta a punto de verse
  y los para al salir. Pesos: portada 2,2 MB; tarjetas entre 0,9 y 1,5 MB.
  Originales 1920x1080 con audio, de 24 a 31 s; salida 800 px (1100 la
  portada), sin pista de audio y CRF 33.
- **El velo no es decorativo.** Sobre los fotogramas claros el texto blanco
  no llega al mínimo de contraste. Con `rgba(40,30,26,.66)` en las tarjetas
  y el degradado de la portada, ningún fotograma baja de 5:1. Si se aclara,
  hay que volver a comprobarlo.
- El **vídeo de presentación** ya está puesto: `assets/video/intro.mp4`,
  minuto y medio con audio, 8,9 MB desde un original de 140 MB. Lleva
  `preload="none"`, así que no se descarga hasta que alguien le da al play.
- **Módulo de «Eventos de empresa» a medio hacer.** Está escrito y maquetado
  pero va con el atributo `hidden`, porque faltan el vídeo de fondo y el texto
  (los manda Silvia). Para encenderlo: dejar `assets/video/eventos.mp4` y su
  poster `eventos.jpg`, escribir el texto donde pone PENDIENTE y quitar el
  `hidden`. Sigue la misma receta que las tarjetas de formato (vídeo de fondo,
  velo oscuro y logo encima), con el logo centrado y el fondo del bloque en el
  color del formulario. Mientras siga oculto el vídeo no se descarga; el logo
  sí, porque Chrome ignora `loading="lazy"` en lo que no se pinta: 21 KB.
- **Destino del formulario.** Hoy abre el correo del visitante con los datos
  rellenados, a `marketing@smartswfl.com`. Falta añadir
  `info@tabernalapepa.es` cuando el cliente confirme ese buzón (el `mailto:`
  admite varias direcciones separadas por comas). Lo suyo sería enviarlo a un
  backend o al CRM, y así el evento `form` del contador contaría entregas
  reales y no intenciones.
- **Dónde se publica.** Su web está hecha en **Jimdo Dolphin**, que no admite
  subir páginas HTML propias. Esta landing necesita hosting aparte (por ejemplo
  un subdominio tipo `franquicias.tabernalapepa.es`) o habría que rehacerla
  dentro de Jimdo, perdiendo control sobre la maquetación.
- La página está en `noindex` mientras sea provisional.
- **El mapa del pie** es un `iframe` de Google con la dirección del local
  (Calle Felipe II, 23, Parla). En Chrome headless sale en blanco; en un
  navegador normal carga bien.

## Notas

- Los enlaces legales apuntan a las páginas reales de su web (aviso legal y
  política de privacidad), no a páginas nuevas.
- Su web ya tiene una página *«Abre tu Taberna La Pepa»*: conviene decidir si
  esta landing la sustituye, la complementa o convive con ella.
- Para revisar la maquetación en móvil de verdad, ver
  `verificar-landings-movil` en las notas: Chrome headless dentro de un iframe
  del ancho que toque.

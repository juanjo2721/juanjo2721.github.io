'use strict';
/* Demo: una página ficticia con seis errores. Cada corrección cambia el HTML de un dato. */
const EN = document.documentElement.lang === 'en';
const t = (es, en) => EN ? en : es;
const $ = id => document.getElementById(id);

const CORRECCIONES = [
  { id: 'hora', nombre: t('Hora de los 10 km', '10 km start time'),
    antes: t('<li>10 km: 07:30</li>', '<li>10 km: 07:30</li>'),
    despues: t('<li>10 km: 07:15</li>', '<li>10 km: 07:15</li>'),
    ve: [t('Largada de los 10 km: 07:30', '10 km start: 07:30'), t('Largada de los 10 km: 07:15', '10 km start: 07:15')] },
  { id: 'precio', nombre: t('Precio de los 10 km', '10 km price'),
    antes: t('<strong>Gs. 140.000</strong>', '<strong>Gs. 140,000</strong>'),
    despues: t('<strong>Gs. 150.000</strong>', '<strong>Gs. 150,000</strong>'),
    ve: [t('Inscripción: Gs. 140.000', 'Entry: Gs. 140,000'), t('Inscripción: Gs. 150.000', 'Entry: Gs. 150,000')] },
  { id: 'dia', nombre: t('Día del retiro de kits', 'Kit collection day'),
    antes: t('<p>Retiro: viernes 11 y sábado 13 de junio</p>', '<p>Collection: Friday 11 and Saturday 13 June</p>'),
    despues: t('<p>Retiro: viernes 11 y sábado 12 de junio</p>', '<p>Collection: Friday 11 and Saturday 12 June</p>'),
    ve: [t('Retiro de kits: viernes 11 y sábado 13 de junio', 'Kit collection: Friday 11 and Saturday 13 June'),
         t('Retiro de kits: viernes 11 y sábado 12 de junio', 'Kit collection: Friday 11 and Saturday 12 June')] },
  { id: 'texto', nombre: t('Texto provisorio', 'Placeholder text'),
    antes: t('<p>Premiación: TBD</p>', '<p>Awards: TBD</p>'),
    despues: t('<p>Premiación: 09:30</p>', '<p>Awards: 09:30</p>'),
    ve: [t('Premiación: TBD', 'Awards: TBD'), t('Premiación: 09:30', 'Awards: 09:30')] },
  { id: 'alt', nombre: t('Texto alternativo', 'Alt text'),
    antes: '<img src="circuito.jpg">',
    despues: t('<img src="circuito.jpg" alt="Mapa del circuito de 10 km alrededor del lago">', '<img src="circuito.jpg" alt="Map of the 10 km course around the lake">'),
    ve: [t('Un lector de pantalla no puede describir esta imagen', 'A screen reader cannot describe this image'),
         t('Un lector de pantalla dice: “Mapa del circuito de 10 km alrededor del lago”', 'A screen reader says: “Map of the 10 km course around the lake”')] },
  { id: 'enlace', nombre: t('Enlace poco claro', 'Unclear link'),
    antes: t('<a href="/reglamento">Clic aquí</a>', '<a href="/rules">Click here</a>'),
    despues: t('<a href="/reglamento">Leer el reglamento</a>', '<a href="/rules">Read the race rules</a>'),
    ve: [t('Clic aquí', 'Click here'), t('Leer el reglamento', 'Read the race rules')] }
];
const listas = new Set();

const nodo = (tag, texto = '', clase = '') => {
  const e = document.createElement(tag);
  e.textContent = texto;
  if (clase) e.className = clase;
  return e;
};

/* Vista previa */
const datos = {};
for (const c of CORRECCIONES) datos[c.id] = nodo(c.id === 'enlace' ? 'u' : 'span');
const parrafo = id => { const p = nodo('p'); p.append(datos[id]); return p; };
const figura = nodo('figure');
figura.innerHTML = '<svg viewBox="0 0 600 160" aria-hidden="true"><ellipse cx="300" cy="80" rx="150" ry="38" fill="#9fd3e6"/><path d="M90 128C90 40 200 22 300 22s230 22 230 66-80 52-230 52S90 150 90 128z" fill="none" stroke="#ff7d00" stroke-width="7"/><circle cx="90" cy="126" r="10" fill="#001524"/></svg>';
const pie = nodo('figcaption');
pie.append(datos.alt);
figura.append(pie);
$('vista').append(
  nodo('h5', t('Carrera Demo del Lago 2027', 'Demo Lake Race 2027')),
  nodo('p', t('Domingo 13 de junio de 2027', 'Sunday 13 June 2027')),
  parrafo('hora'), parrafo('precio'), figura, parrafo('dia'), parrafo('texto'), parrafo('enlace'));

/* Lista de correcciones */
const botones = CORRECCIONES.map(c => {
  const b = nodo('button');
  b.type = 'button';
  b.append(c.nombre, nodo('span'));
  b.addEventListener('click', () => {
    if (listas.has(c.id)) listas.delete(c.id); else listas.add(c.id);
    dibujar(c);
  });
  return b;
});
$('correcciones').append(...botones);

function dibujar(actual) {
  CORRECCIONES.forEach((c, i) => {
    const ok = listas.has(c.id);
    botones[i].setAttribute('aria-pressed', String(ok));
    botones[i].lastChild.textContent = ok ? t('Corregido', 'Fixed') : t('Corregir', 'Fix');
    datos[c.id].textContent = c.ve[Number(ok)];
    datos[c.id].className = ok ? 'dato ok' : 'dato';
  });
  const faltan = CORRECCIONES.length - listas.size;
  $('estado').textContent = faltan === 0
    ? t('Lista para publicar.', 'Ready to publish.')
    : t(`No publicar todavía. Correcciones pendientes: ${faltan}.`, `Not ready to publish. Fixes left: ${faltan}.`);
  $('codigo').replaceChildren(
    nodo('p', t('HTML recibido', 'HTML received')), nodo('pre', actual.antes),
    nodo('p', t('HTML corregido', 'HTML fixed')), nodo('pre', actual.despues));
}
$('reiniciar').addEventListener('click', () => { listas.clear(); dibujar(CORRECCIONES[4]); });
dibujar(CORRECCIONES[4]);

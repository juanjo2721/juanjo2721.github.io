'use strict';
const $ = id => document.getElementById(id);
const nodo = (tag, texto = '', clase = '') => {
  const e = document.createElement(tag);
  e.textContent = texto;
  e.className = clase;
  return e;
};
const EN = document.documentElement.lang === 'en';
const t = (es, en) => EN ? en : es;
const miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, EN ? ',' : '.');

/* Trayectoria: el final de las barras es siempre la fecha de hoy. */
{
  const hoy = new Date();
  const fin = hoy.getFullYear() + (hoy.getMonth() + hoy.getDate() / 31) / 12;
  document.documentElement.style.setProperty('--fin', fin.toFixed(2));
  const anios = document.querySelector('.anios');
  for (let a = 2027; a + .5 < fin; a++) {
    const li = nodo('li', String(a));
    li.style.setProperty('--d', a);
    anios.append(li);
  }
}

/* Demo de Zeus: misma regla que planificar_stock() en app_pmc_v2.py, con lotes ficticios.
   Cada número se usa una sola vez; si está en varios lotes, gana el sobrante. */
const LOTES = {
  verde: [
    { lote: 'V1', desde: 8500, hasta: 9000, sobrante: false },
    { lote: 'V2', desde: 9300, hasta: 9999, sobrante: false },
    { lote: 'V3', desde: 8900, hasta: 9100, sobrante: true }
  ],
  naranja: [
    { lote: 'N1', desde: 1001, hasta: 2500, sobrante: false },
    { lote: 'N2', desde: 2001, hasta: 3150, sobrante: false },
    { lote: 'N3', desde: 2001, hasta: 2200, sobrante: true }
  ]
};

function planificar(lotes, cantidad) {
  const porNumero = new Map();
  [...lotes].sort((a, b) => b.sobrante - a.sobrante).forEach(l => {
    for (let n = l.desde; n <= l.hasta; n++) if (!porNumero.has(n)) porNumero.set(n, l);
  });
  const elegidos = [...porNumero].sort((a, b) => a[0] - b[0]).slice(0, cantidad);
  const bloques = [];
  for (const [n, l] of elegidos) {
    const ultimo = bloques[bloques.length - 1];
    if (ultimo && ultimo.lote === l && ultimo.hasta + 1 === n) ultimo.hasta = n;
    else bloques.push({ lote: l, desde: n, hasta: n });
  }
  return { total: porNumero.size, bloques };
}

function mostrarPlan() {
  const color = $('color').value;
  const cantidad = Math.floor(Number($('cantidad').value));
  const lotes = LOTES[color];
  const { total, bloques } = planificar(lotes, cantidad);
  const alcanza = cantidad <= total;
  $('zeus-resumen').textContent = alcanza
    ? t(`Asignados: ${miles(cantidad)}. Bloques: ${bloques.length}. Quedan: ${miles(total - cantidad)}.`,
        `Assigned: ${miles(cantidad)}. Blocks: ${bloques.length}. Left: ${miles(total - cantidad)}.`)
    : t(`No alcanza: pediste ${miles(cantidad)} y hay ${miles(total)} números distintos. No se asignó nada.`,
        `Not enough stock: you asked for ${miles(cantidad)} and there are ${miles(total)} different numbers. Nothing was assigned.`);
  const usados = alcanza ? bloques : [];

  const min = Math.min(...lotes.map(l => l.desde));
  const ancho = Math.max(...lotes.map(l => l.hasta)) - min + 1;
  const tramo = (desde, hasta, clase) => {
    const i = nodo('i', '', clase);
    i.style.left = `${(desde - min) / ancho * 100}%`;
    i.style.width = `${(hasta - desde + 1) / ancho * 100}%`;
    return i;
  };
  $('zeus-lotes').className = color;
  $('zeus-lotes').replaceChildren(...lotes.map(l => {
    const fila = nodo('div', '', 'lote');
    const barra = nodo('div', '', 'barra');
    barra.append(tramo(l.desde, l.hasta, 'stock'));
    usados.filter(b => b.lote === l).forEach(b => barra.append(tramo(b.desde, b.hasta, 'uso')));
    fila.append(nodo('span', `${l.lote}: ${l.desde} ${t('a', 'to')} ${l.hasta}`), barra);
    return fila;
  }));
  $('zeus-tabla').replaceChildren(...usados.map(b => {
    const tr = document.createElement('tr');
    [b.lote.lote, b.desde, b.hasta, miles(b.hasta - b.desde + 1), b.lote.sobrante ? t('Sobrante', 'Leftover') : t('Disponible', 'Available')]
      .forEach(v => tr.append(nodo('td', v)));
    return tr;
  }));
}
function ajustarDeslizador() {
  $('deslizar').max = planificar(LOTES[$('color').value], 1).total;
  $('deslizar').value = $('cantidad').value;
}
$('zeus-form').addEventListener('submit', e => e.preventDefault());
$('color').addEventListener('change', () => { ajustarDeslizador(); if ($('cantidad').checkValidity()) mostrarPlan(); });
$('cantidad').addEventListener('input', () => { $('deslizar').value = $('cantidad').value; if ($('cantidad').checkValidity()) mostrarPlan(); });
$('cantidad').addEventListener('change', () => $('zeus-form').reportValidity());
$('deslizar').addEventListener('input', () => { $('cantidad').value = $('deslizar').value; mostrarPlan(); });
ajustarDeslizador();
mostrarPlan();

/* Demo de Hades: simula las reglas de guardarEntrega() sin conectarse a ningún servidor. */
const stock = EN
  ? { XS: 5, S: 12, M: 20, L: 15, XL: 6, XXL: 0 }
  : { XP: 5, P: 12, M: 20, G: 15, XG: 6, XXG: 0 };
const entregados = new Set(['1250']);
let talle = '';

const botones = Object.keys(stock).map(nombre => {
  const b = nodo('button', nombre);
  b.type = 'button';
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => {
    talle = nombre;
    botones.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $('dorsal').focus({ preventScroll: true });
  });
  return b;
});
$('hades-talles').append(...botones);

function resultado(tipo, titulo, detalle, numero = '') {
  $('hades-resultado').className = `dorsal ${tipo}`;
  const n = nodo('span', numero || '0000', numero.length > 4 ? 'numero largo' : 'numero');
  n.setAttribute('aria-hidden', 'true');
  $('hades-resultado').replaceChildren(nodo('strong', titulo), n, nodo('span', detalle));
}
$('hades-form').addEventListener('submit', e => {
  e.preventDefault();
  const texto = $('dorsal').value.trim();
  const dorsal = String(Number(texto));
  if (!talle) return resultado('error', t('Elegí un talle', 'Choose a size'), t('Seleccioná la prenda antes de escanear.', 'Select the T-shirt before scanning.'));
  if (!/^\d{1,7}$/.test(texto) || Number(texto) === 0) {
    resultado('error', t('Dorsal inválido', 'Invalid bib'), t('Tiene que ser un número de 1 a 7 dígitos.', 'It must be a number with 1 to 7 digits.'));
  } else if (entregados.has(dorsal)) {
    resultado('error', t('Dorsal duplicado', 'Duplicate bib'), t(`El ${dorsal} ya tiene una entrega activa en este evento.`, `Bib ${dorsal} already has an active delivery for this event.`), dorsal);
  } else if (stock[talle] < 1) {
    resultado('error', t('Sin stock recibido', 'No stock received'), t(`Las remeras ${talle} están previstas, pero todavía no llegaron.`, `Size ${talle} T-shirts are planned but have not arrived yet.`), dorsal);
  } else {
    stock[talle]--;
    entregados.add(dorsal);
    resultado('ok', t('Entrega registrada', 'Delivery saved'), t(`Dorsal ${dorsal}, remera ${talle}. Quedan ${stock[talle]}.`, `Bib ${dorsal}, size ${talle}. ${stock[talle]} left.`), dorsal);
  }
  $('dorsal').value = '';
  $('dorsal').focus({ preventScroll: true });
});

/* Dashboard: la lista cambia la captura. Sin JavaScript, cada enlace abre la imagen. */
$('bi-paginas').addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  for (const x of document.querySelectorAll('#bi-paginas a')) x.removeAttribute('aria-current');
  a.setAttribute('aria-current', 'true');
  $('bi-grande').href = a.href;
  $('bi-imagen').src = a.href;
  $('bi-imagen').alt = a.dataset.alt;
});

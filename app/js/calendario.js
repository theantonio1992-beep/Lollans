// Calendario: el mes entero, y debajo lo que hay el día que tocas. Los camiones salen solos de Carga.
import { html, useState, I, Chip, Cabeza, Hoja, Letra, ir, num, Tic } from './ui.js';
import { CLIENTES, GENTE, dia, iso, nomFecha } from './datos.js';
import * as st from './store.js';
const TIPO = { camion: ['Camión', 'carga'], visita: ['Visita', 'clientes'], muestra: ['Muestra', 'estudio'], feria: ['Feria', 'negocio'], otro: ['Otro', 'reloj'] };
const MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const mueve = (f, n) => { const [a, m, d] = f.split('-'); return iso(new Date(a, m - 1, +d + n)); };
const Sello = ({ t, g = 46, i = 24 }) => html`<span class=${'sello ' + t} style=${`width:${g}px;height:${g}px`}><${I} n=${TIPO[t][1]} t=${i}/></span>`;
const nombre = c => c.t || CLIENTES[c.cli]?.n || TIPO[c.tipo][0];

/* Todo lo que tiene fecha, en orden. solo: 'camion' para la pantalla de Carga. */
export const eventos = (s, solo) => [
  ...Object.entries(s.camiones).map(([id, k]) => ({ id, tipo: 'camion', cli: k.cli, f: iso(dia(k.d)), h: k.h })),
  ...(solo ? [] : s.citas)
].sort((a, b) => (a.f + (a.h || '')).localeCompare(b.f + (b.h || '')));
const cae = (c, f) => c.f <= f && f <= (c.fin || c.f);
export const proximas = (s, cli) => s.citas.filter(c => !c.ok && (c.fin || c.f) >= iso(new Date()) && (!cli || c.cli === cli)).sort((a, b) => (a.f + (a.h || '')).localeCompare(b.f + (b.h || '')));

export function FilaCita({ c, abre, fecha }) {
  const s = st.estado(), cu = [fecha && nomFecha(c.f), c.fin && c.fin > c.f && 'hasta ' + nomFecha(c.fin), c.h].filter(Boolean).join(' · ');
  if (c.tipo === 'camion') { const k = st.camion(s, c.id); return html`<button class="dato" onClick=${() => ir('carga-' + c.id)}><${Sello} t="camion"/><span><b>${CLIENTES[c.cli].n}</b><small>${[cu, `${num(k.car)} de ${num(k.tot)} bultos`].join(' · ')}</small></span><${I} n="sig"/></button>`; }
  return html`<div class=${'dato ' + (c.ok ? 'hecha' : '')}><button class="citab" onClick=${() => abre(c)}><${Sello} t=${c.tipo}/><span><b>${nombre(c)}</b><small>${[TIPO[c.tipo][0], c.t && CLIENTES[c.cli]?.n, cu].filter(Boolean).join(' · ')}</small></span></button><button class=${'red ' + (c.ok ? 'on' : '')} aria-pressed=${!!c.ok} aria-label=${`Hecho: ${nombre(c)}`} onClick=${() => st.citaHecha(c.id)}>${c.ok ? html`<${Tic}/>` : html`<${I} n="ok"/>`}</button></div>`;
}

export function HojaCita({ c, cierra }) {
  const [d, setD] = useState({ tipo: 'visita', cli: '', t: '', h: '', fin: '', ...c }), pon = x => setD(v => ({ ...v, ...x })), vale = d.f && (d.t.trim() || d.cli);
  const guarda = e => { e.preventDefault(); if (!vale) return; st.guardaCita({ ...d, t: d.t.trim(), fin: d.tipo === 'feria' && d.fin > d.f ? d.fin : '' }); cierra(); };
  return html`<${Hoja} t=${c.id ? 'Cambiar cita' : 'Nueva cita'} cierra=${cierra}><form class="clave" onSubmit=${guarda}>
    <div class="tipos" role="group" aria-label="Tipo">${Object.entries(TIPO).filter(([k]) => k !== 'camion').map(([k, [n]]) => html`<button type="button" key=${k} class=${d.tipo === k ? 'on' : ''} aria-pressed=${d.tipo === k} onClick=${() => pon({ tipo: k })}><${Sello} t=${k}/>${n}</button>`)}</div>
    <div class="opc" role="group" aria-label="Cliente">${Object.entries(CLIENTES).map(([k, x]) => html`<button type="button" key=${k} class=${d.cli === k ? 'on' : ''} aria-pressed=${d.cli === k} onClick=${() => pon({ cli: d.cli === k ? '' : k })}>${x.n}</button>`)}</div>
    <label>${d.cli ? 'Detalle, si hace falta' : 'Qué es'}<input value=${d.t} onInput=${e => pon({ t: e.target.value })} maxlength="60" autocomplete="off"/></label>
    <div class="cuando"><label>Día<input type="date" required value=${d.f} onInput=${e => pon({ f: e.target.value })}/></label>${d.tipo === 'feria' ? html`<label key="fin">Hasta<input type="date" min=${d.f} value=${d.fin} onInput=${e => pon({ fin: e.target.value })}/></label>` : html`<label key="h">Hora<input type="time" value=${d.h} onInput=${e => pon({ h: e.target.value })}/></label>`}</div>
    <button class="bt p g w" disabled=${!vale}>Guardar</button>${c.id && html`<button type="button" class="bt w" onClick=${() => { st.borraCita(c.id); cierra(); }}>Borrar cita</button>`}</form></${Hoja}>`;
}

export function Mes({ solo }) {
  const s = st.estado(), hoy = iso(new Date()), ev = eventos(s, solo), [dd, setDia] = useState(() => solo ? ev.find(e => e.f >= hoy)?.f || hoy : hoy), [ho, setHo] = useState(null);
  const [a, m] = dd.split('-').map(Number), n = new Date(a, m, 0).getDate(), hueco = (new Date(a, m - 1, 1).getDay() + 6) % 7, del = ev.filter(e => cae(e, dd));
  const otro = k => { const x = new Date(a, m - 1 + k, 1); setDia(iso(x).slice(0, 7) === hoy.slice(0, 7) ? hoy : iso(x)); };
  const tecla = e => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!k) return; e.preventDefault(); const f = mueve(dd, k), g = e.currentTarget; setDia(f); setTimeout(() => g.querySelector('.on')?.focus(), 30); };
  const sig = !del.length && ev.find(e => e.f > dd && !e.ok);
  return html`<div class="ancho"><div><div class="mesc"><h2 aria-live="polite">${MES[m - 1]} <span>${a}</span></h2>${dd !== hoy && html`<button class="bt m" onClick=${() => setDia(hoy)}>Hoy</button>`}<button class="red" aria-label="Mes anterior" onClick=${() => otro(-1)}><${I} n="atras"/></button><button class="red" aria-label="Mes siguiente" onClick=${() => otro(1)}><${I} n="sig"/></button></div>
    <div class="sem" aria-hidden="true">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => html`<span>${x}</span>`)}</div>
    <div class="mes" key=${a + '-' + m} onKeyDown=${tecla}>${Array.from({ length: n }, (_, i) => { const f = iso(new Date(a, m - 1, i + 1)), l = ev.filter(e => cae(e, f)), on = f === dd;
      return html`<button key=${f} data-f=${f} style=${i ? '' : `grid-column:${hueco + 1}`} tabindex=${on ? 0 : -1} class=${[on && 'on', f === hoy && 'hoy', f < hoy && 'ido', (hueco + i) % 7 > 4 && 'fin'].filter(Boolean).join(' ')} aria-pressed=${on} aria-label=${`${i + 1} de ${MES[m - 1].toLowerCase()}${f === hoy ? ', hoy' : ''}: ${l.length ? l.map(e => TIPO[e.tipo][0].toLowerCase() + ' ' + nombre(e)).join(', ') : 'nada'}`} onClick=${() => setDia(f)}><b>${i + 1}</b><span class="mpts">${l.slice(0, l.length > 2 ? 1 : 2).map(e => html`<${Sello} t=${e.tipo} g="19" i="13"/>`)}${l.length > 2 && html`<em>+${l.length - 1}</em>`}</span></button>`; })}</div></div>
    <div><div class="h" style="margin-top:22px"><h2 style="text-transform:capitalize">${nomFecha(dd)}</h2>${!solo && html`<button class="bt m p" onClick=${() => setHo({ f: dd })}><${I} n="mas" t="20" g="2.800"/>Añadir</button>`}</div>
    ${del.map(c => html`<${FilaCita} key=${c.tipo + c.id} c=${c} abre=${setHo}/>`)}
    ${!del.length && html`<p class="vacio">${solo ? 'No sale ningún camión' : 'Nada este día'}</p>`}${sig && html`<button class="bt w" onClick=${() => setDia(sig.f)}>Ir a lo siguiente: ${nomFecha(sig.f)}</button>`}</div></div>${ho && html`<${HojaCita} c=${ho} cierra=${() => setHo(null)}/>`}`;
}
export const Calendario = ({ der }) => html`<${Cabeza} t="Calendario" atras=${GENTE[st.estado().yo].tabs.includes('calendario') ? null : 'hoy'} der=${der}/><${Mes}/>`;
/* Lo pendiente con un cliente, en su ficha */
export function Agenda({ cli }) {
  const l = proximas(st.estado(), cli), [ho, setHo] = useState(null);
  return html`<div class="h"><h2>Agenda</h2><button class="bt m" onClick=${() => setHo({ f: iso(new Date()), cli })}><${I} n="mas" t="20" g="2.800"/>Añadir</button></div>${l.map(c => html`<${FilaCita} key=${c.id} c=${c} abre=${setHo} fecha/>`)}${!l.length && html`<p class="vacio">Nada pendiente</p>`}${ho && html`<${HojaCita} c=${ho} cierra=${() => setHo(null)}/>`}`;
}

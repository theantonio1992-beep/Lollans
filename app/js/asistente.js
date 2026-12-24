// Asistente: se le habla o se le escribe. Contesta con los datos de la app y hace lo sencillo: abrir, apuntar una cita, poner una nota primera.
import { html, useState, useEffect, useRef, I, Cara, Hoja, Fila, ir, num, SECC } from './ui.js';
import { GENTE, APARADORAS, CLIENTES, dia, iso, nomDia, nomFecha } from './datos.js';
import * as st from './store.js';
import * as voz from './voz.js';
import { eventos, proximas } from './calendario.js';
const limpio = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), mayus = t => t[0].toUpperCase() + t.slice(1);
// Lo dictado llega con otra ortografía: «nórdica», «nota 3 3 6», «n f 336»
const oido = t => limpio(t).replace(/[¿?¡!.,;](?!\d)/g, ' ').replace(/\b(\d) (\d) (\d)\b/g, '$1$2$3').replace(/\s+/g, ' ').trim();
const suena = w => w.replace(/qu/g, 'c').replace(/[kq]/g, 'c').replace(/ph/g, 'f').replace(/v/g, 'b').replace(/z/g, 's').replace(/h/g, '').replace(/ou/g, 'u').replace(/ai|ei/g, 'e').replace(/(.)\1/g, '$1');
const lejos = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const f = [i]; for (let j = 1; j <= b.length; j++) f[j] = Math.min(p[j] + 1, f[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = f; } return p[b.length]; };
const COMUN = new Set(['home', 'plus', 'sol', 'grupo', 'group', 'calzados']);
export const quien = q => { const ws = q.split(' ').map(suena); let m = null; for (const [k, c] of Object.entries(CLIENTES)) for (const w of limpio(c.n).split(' ')) { if (w.length < 4 || COMUN.has(w)) continue; const x = suena(w); for (const y of ws) { const d = x === y ? 0 : x.length > 4 && y.length > 4 ? lejos(x, y) : 9; if (d <= 1 && (!m || d < m[1])) m = [k, d]; } } return m?.[0]; };
const DS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'], MS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const NUM = { una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };
export function cuando(q0) {
  const q = q0.replace(/(por|de|a) la manana/g, ''), h = dia(0), mas = n => { const d = new Date(h); d.setDate(d.getDate() + n); return iso(d); };
  if (/pasado manana/.test(q)) return mas(2); if (/\bmanana\b/.test(q)) return mas(1); if (/\bhoy\b/.test(q)) return mas(0);
  const f = q.match(new RegExp(`\\b(\\d{1,2}|uno|primero) de (${MS.join('|')})`)); if (f) { const n = +f[1] || 1, m = MS.indexOf(f[2]); let d = new Date(h.getFullYear(), m, n); if (d < h) d = new Date(h.getFullYear() + 1, m, n); return d.getDate() === n ? iso(d) : null; }
  const x = q.match(/\bdia (\d{1,2})\b/) || q.match(/\bel (\d{1,2})\b(?! de)/); if (x) { for (let k = 0; k < 3; k++) { const d = new Date(h.getFullYear(), h.getMonth() + k, +x[1]); if (d >= h && d.getDate() === +x[1]) return iso(d); } return null; }
  const s = DS.findIndex(d => new RegExp(`\\b${d}\\b`).test(q)); if (s >= 0) return mas((s - h.getDay() + 7) % 7 || 7); return null;
}
export function hora(q) {
  const m = q.match(/\ba las? (\d{1,2}|[a-z]+)(?:(?::| )(\d{2})\b)?( y media| y cuarto| menos cuarto)?/); if (!m) return ''; let h = +m[1] || NUM[m[1]], n = +m[2] || 0; if (!h || h > 23 || n > 59) return '';
  if (m[3] === ' y media') n = 30; if (m[3] === ' y cuarto') n = 15; if (m[3] === ' menos cuarto') { h--; n = 45; }
  if (h < 12 && (/tarde|noche/.test(q) || h < 7 && !/manana/.test(q.slice(m.index)))) h += 12; return `${String(h).padStart(2, '0')}:${String(n).padStart(2, '0')}`;
}
const CALEN = ['antonio', 'jaime', 'jonathan'], DIR = ['antonio', 'jaime', 'cati'];
export const ordenes = p => ['Preguntar por notas, clientes, camiones y material', 'Abrir sus pantallas', ...(CALEN.includes(p) ? ['Apuntar citas en el calendario'] : []), ...(DIR.includes(p) ? ['Poner una nota primera'] : [])];
const vaCal = s => CALEN.includes(s.yo) ? ['Ver el calendario', 'calendario'] : null;
const ficha = (s, k) => ['antonio', 'jaime', 'cati', 'jonathan'].includes(s.yo) ? ['Ver el cliente', 'cliente-' + k] : null;
const PANT = { calendario: /calendario|agenda/, estudio: /estudio|diseno/, marcha: /pedidos/, clientes: /clientes/, prioridades: /prioridad/, fabrica: /fabrica/, negocio: /negocio/, equipo: /equipo/, ruta: /\bruta|reparto/, material: /material/, carga: /carga|camion/, puesto: /trabajo|puesto/, hoy: /\bhoy\b|inicio/ };
const puedeVer = (yo, k) => GENTE[yo].tabs.includes(k) || k === 'calendario' && CALEN.includes(yo) || k === 'equipo' && yo === 'antonio' || k === 'clientes' && GENTE[yo].tabs.includes('marcha') || k === 'carga' && DIR.includes(yo);
/* Órdenes: solo al terminar de hablar o al pulsar Intro, nunca mientras se escribe. Devuelve null si no es una orden. */
export function manda(s, texto) {
  const q = oido(texto), yo = s.yo;
  if (/^(por favor )?(abre|abreme|abrir|ve a|vete a|ir a|llevame|ensename|muestrame|quiero ver)\b/.test(q)) {
    const id = q.match(/\b(\d{3})(r?)\b/), c = quien(q); if (id || c) { const r = contesta(s, texto); return r.no || !r.b && !(id && r.l) ? { t: r.t } : { t: r.t, va: id && r.l && !/pedido/.test(q) ? 'nota-' + r.l[0].id : r.b[1] }; }
    const k0 = Object.keys(PANT).find(k => PANT[k].test(q)), k = k0 === 'marcha' && GENTE[yo].tabs.includes('pedidos') ? 'pedidos' : k0; if (k) return puedeVer(yo, k) ? { t: 'Abierto.', va: k } : { t: 'Esa pantalla no está en tu usuario.' };
    const sec = Object.keys(SECC).find(x => q.includes(limpio(SECC[x].n))); if (sec && GENTE[yo].tabs.includes('fabrica')) return { t: contesta(s, SECC[sec].n).t, va: 'seccion-' + sec };
  }
  if (/\b(apunta|apuntame|anota|anotame|pon|ponme|anade|agenda|crea|recuerdame|programa)\b/.test(q) && /visita|feria|muestra|\bcita|llama|reunion|recuerdame|recordatorio/.test(q)) {
    if (!CALEN.includes(yo)) return { t: 'Tu usuario no tiene calendario.' };
    const cli = quien(q) || '', tipo = /visita/.test(q) ? 'visita' : /feria/.test(q) ? 'feria' : /muestra/.test(q) ? 'muestra' : 'otro', t = tipo === 'feria' ? 'Feria' : tipo === 'muestra' ? 'Enviar muestra' : tipo === 'visita' ? '' : /llama/.test(q) ? 'Llamar' : /reunion/.test(q) ? 'Reunión' : 'Cita', f = cuando(q), h = hora(q);
    if (!cli && tipo !== 'feria') return { t: '¿Con qué cliente?', sigue: texto }; if (!f) return { t: '¿Qué día?', sigue: texto };
    st.guardaCita({ tipo, cli, t, f, h, fin: '' }); return { t: `Apuntado: ${(t || tipo).toLowerCase()}${cli ? (t === 'Llamar' ? ' a ' : ' con ') + CLIENTES[cli].n : ''}, ${nomFecha(f)}${h ? ' a las ' + h : ''}.`, b: vaCal(s) };
  }
  if (/\b(pon|pasa|sube|adelanta|prioriza)\b/.test(q) && /primer|delante|priori|urgent|adelanta/.test(q)) {
    if (!DIR.includes(yo)) return { t: 'Tu usuario no puede cambiar el orden.' }; const id = q.match(/\b(\d{3})(r?)\b/); if (!id) return { t: '¿Qué nota pongo primera?', sigue: texto };
    const n = st.nota(s, id[1] + id[2].toUpperCase()); if (!n) return { t: `No hay ninguna nota ${id[1]}.` }; if (n.i >= 5) return { t: `La ${n.id} ya está terminada.` }; if (n.vip) return { t: `La ${n.id} ya va primera.` }; st.primero(n.id); return { t: st.tostada().m.replace(/NF-/g, 'La ').replace(' · ', ', ') + '.', l: [n.id] };
  }
  return null;
}
export function contesta(s, texto) {
  const q = oido(texto), viva = s.notas.filter(n => n.i < 5), tarde = l => l.filter(n => st.plan(s, n).e === 'tarde').sort((a, b) => st.plan(s, a).mar - st.plan(s, b).mar);
  const pd = q.match(/pedido\s*(\d{3})/); if (pd) { const p = st.enMarcha(s).find(x => x.id === pd[1]), e = s.pedidos.find(x => x.id === pd[1]); return p ? { t: `${CLIENTES[p.cli].n}, ${num(p.pares)} pares. Sale ${nomDia(p.d)}${p.e === 'tarde' ? ` y va ${st.horas(p.mar)} tarde` : ''}.`, l: p.l.slice(0, 3), b: ['Ver el pedido', 'pedido-' + p.id] } : { t: e ? `${CLIENTES[e.cli].n}, ${num(e.pares)} pares. Sin empezar.` : `No hay ningún pedido ${pd[1]}.` }; }
  const id = q.match(/\b(\d{3})(r?)\b/); if (id) { const n = st.nota(s, id[1] + id[2].toUpperCase()); if (n) { const p = st.plan(s, n), en = n.i === 1 && n.ap && !n.van ? 'casa de ' + APARADORAS[n.ap.q].c : SECC[st.donde(n)].n.toLowerCase(); return { t: `Está en ${en}. ${n.i >= 5 ? 'Lista para cargar' : p.e === 'tarde' ? 'Va ' + st.dice(p) : p.e === 'justo' ? 'Llega justo' : 'Llega a tiempo'}.`, l: [n] }; } return { t: `No hay ninguna nota ${id[1]}.` }; }
  const c0 = quien(q); if (c0) {
    const l = st.enMarcha(s).filter(p => p.cli === c0), t = l.filter(p => p.e === 'tarde'), inc = l.reduce((a, p) => a + p.inc.length, 0), p0 = [...l].sort((a, b) => a.d - b.d)[0], ag = proximas(s, c0)[0];
    if (!l.length) return { t: `${CLIENTES[c0].n} no tiene pedidos en marcha.`, cli: c0, b: ficha(s, c0) };
    if (/cuando|sale|que dia|fecha/.test(q)) return { cli: c0, t: `${CLIENTES[c0].n} sale ${nomDia(p0.d)} a las ${p0.h}.${t.length ? ` ${t.length > 1 ? t.length + ' pedidos van' : 'El ' + t[0].num + ' va'} tarde.` : ''}`, b: ficha(s, c0) };
    return { cli: c0, t: `${CLIENTES[c0].n}: ${l.length} ${l.length > 1 ? 'pedidos' : 'pedido'} en marcha, ${num(l.reduce((a, p) => a + p.pares, 0))} pares. Sale ${nomDia(p0.d)} a las ${p0.h}. ${t.length ? `${t.length > 1 ? t.length + ' pedidos no llegan' : 'El ' + t[0].num + ' va ' + st.horas(t[0].mar) + ' tarde'}.` : 'Todo llega a su fecha.'}${inc ? ` ${inc} ${inc > 1 ? 'incidencias' : 'incidencia'}.` : ''}${ag ? ` Lo próximo con el cliente, ${nomFecha(ag.f)}: ${(ag.t || ag.tipo).toLowerCase()}.` : ''}`, l: tarde(l.flatMap(p => p.l.filter(n => n.i < 5))), b: ficha(s, c0) };
  }
  if (GENTE[s.yo]?.tarea && /que tengo|me toca|siguiente|me queda|que hago/.test(q)) { const l = st.cola(s, GENTE[s.yo].tarea), n = l[0]; return n ? { t: `Ahora ${n.m}, nota ${n.id}, ${num(n.pares)} pares. ${l.length > 1 ? `Después hay ${l.length - 1} más.` : 'Es la última.'}`, l: l.slice(0, 3) } : { t: 'No tienes nada en cola.' }; }
  if (/que tengo|que hay|agenda|calendario|\bcitas?\b|visita|feria/.test(q)) {
    const f = cuando(q); if (f) { const l = eventos(s).filter(x => !x.ok && x.f <= f && f <= (x.fin || x.f)); return { t: l.length ? `${mayus(nomFecha(f))}: ${l.map(x => x.tipo === 'camion' ? `sale el camión de ${CLIENTES[x.cli].n} a las ${x.h}` : [(x.t || x.tipo).toLowerCase() + (x.cli ? (x.t === 'Llamar' ? ' a ' : ' con ') + CLIENTES[x.cli].n : ''), x.h && 'a las ' + x.h].filter(Boolean).join(' ')).join('; ')}.` : `${mayus(nomFecha(f))} no hay nada apuntado.`, b: vaCal(s) }; }
    const e = proximas(s)[0]; return { t: e ? `Lo próximo, ${nomFecha(e.f)}: ${[e.t || e.tipo, CLIENTES[e.cli]?.n].filter(Boolean).join(', ')}.` : 'No hay nada apuntado.', b: vaCal(s) };
  }
  if (/incidencia|problema|faltan? pares/.test(q)) { const l = st.enMarcha(s).flatMap(p => p.inc.map(x => ({ ...x, cli: p.cli }))); return { t: l.length ? `${l.length} ${l.length > 1 ? 'incidencias' : 'incidencia'}. ${l.slice(0, 3).map(x => `${CLIENTES[x.cli].n}: ${x.t.toLowerCase()}`).join('. ')}.` : 'No hay incidencias abiertas.', l: l.map(x => st.nota(s, x.nota)) }; }
  if (/pedidos/.test(q)) { const l = st.enMarcha(s), t = l.filter(p => p.e === 'tarde'); return { t: `${l.length} pedidos en marcha, ${num(l.reduce((a, p) => a + p.pares, 0))} pares. ${t.length ? `${t.length > 1 ? 'No llegan' : 'No llega'}: ${t.map(p => `${CLIENTES[p.cli].n}, el ${p.num}`).join('; ')}.` : 'Todos llegan a su fecha.'}`, b: GENTE[s.yo].tabs.includes('marcha') ? ['Ver los pedidos', 'marcha'] : null }; }
  const ap = Object.keys(APARADORAS).find(a => q.includes(limpio(APARADORAS[a].c)) || q.includes(a)); if (ap) { const c = st.casa(s, ap), l = [...c.recoger, ...c.fase]; return { t: l.length ? `Tiene ${st.suma(l)} pares en casa${c.recoger.length ? `, ${st.suma(c.recoger)} terminados` : ''}.` : 'No tiene faena.', l, q: ap, b: ['Ver su ficha', 'casa-' + ap] }; }
  if (/maquina|\bparad|averia|\biny-/.test(q)) { const m = s.maquinas.filter(x => x.e === 'parada'); return { t: m.length ? `${m.map(x => x.id).join(' y ')} parada: ${(m[0].por || 'avería').toLowerCase()}.` : 'Ninguna máquina parada.', b: ['Ver inyección', 'seccion-inyeccion'] }; }
  if (/tarde|retras|llega|urgen|priori/.test(q)) { const l = tarde(viva); return { t: l.length ? `${l.length} ${l.length > 1 ? 'notas no llegan' : 'nota no llega'} al camión.` : 'Todo llega al camión.', l }; }
  if (/atasc|cuello|sobrecarg|mas carga/.test(q)) { const a = Object.keys(SECC).filter(k => k !== 'camion').map(k => [k, k === 'aparado' ? st.suma(st.enSec(s, k)) / SECC[k].cap : st.carga(s, k).d]).sort((x, y) => y[1] - x[1])[0]; return { t: `${SECC[a[0]].n}, con ${a[1].toFixed(1).replace('.', ',')} días de trabajo.`, l: st.enSec(s, a[0]).slice(0, 3), b: ['Ver la sección', 'seccion-' + a[0]] }; }
  if (/camion|carga|sale|bulto/.test(q)) { const k = st.camion(s, 'c1'); return { t: `${CLIENTES[k.cli].n}, ${nomDia(k.d)} a las ${k.h}. Faltan ${k.tot - k.car} bultos.`, b: ['Ver el camión', 'carga-c1'] }; }
  const mt = s.material.filter(m => limpio(m.n).split(' ').some(w => w.length > 3 && q.includes(w.slice(0, 5)))); if (mt.length || /material/.test(q)) { const m = mt.length ? mt : s.material.filter(x => x.q < x.min); return { t: m.length ? m.map(x => `${x.n}: ${num(x.q)}`).join('. ') + '.' : 'Nada por debajo del mínimo.', b: ['Ver material', 'material'] }; }
  const sec = Object.keys(SECC).find(k => q.includes(limpio(SECC[k].n))); if (sec) { const c = st.carga(s, sec); return { t: `${SECC[sec].n}: ${num(c.p)} pares en ${c.l.length} notas.`, l: c.l.slice(0, 3), b: ['Ver la sección', 'seccion-' + sec] }; }
  const m = s.notas.filter(n => q.length > 2 && limpio(n.m).includes(q)); if (m.length) return { t: `${m.length} ${m.length > 1 ? 'notas' : 'nota'}, ${num(st.suma(m))} pares.`, l: m.slice(0, 5) };
  return { no: true, t: 'No te he entendido. Prueba con una nota, un cliente, un día o una sección.' };
}

/* ---------- la hoja ---------- */
let sigue = '', tema = '', entra = () => {}; // sigue: orden a medias; tema: el último cliente nombrado
export const pregunta = () => { sigue = ''; tema = ''; voz.escucha(t => entra(t)); };
export function Asistente({ cierra }) {
  const s = st.estado(), [q, setQ] = useState(''), [r, setR] = useState(null), [v, setV] = useState(voz.estado()), inp = useRef();
  const va = h => { cierra(); ir(h); };
  const responde = (t, habla) => {
    const todo = sigue ? sigue + ' ' + t : t, e = st.estado(); let x = manda(e, todo); if (!x && sigue) x = manda(e, t); sigue = x?.sigue || '';
    if (!x) { x = contesta(e, t); if (tema && !x.cli && (x.no || /^y\b/.test(oido(t))) && /^y\b|sale|pares|pedidos?|llega|incidencia|cita|visita/.test(oido(t))) { const y = contesta(e, t + ' ' + CLIENTES[tema].n); if (y.cli) x = y; } }
    if (x.cli) tema = x.cli; x = { ...x, l: x.l?.map(n => n.id || n) }; setQ(t); setR(x); if (habla) voz.di(x.t); if (x.va) va(x.va);
  };
  entra = t => responde(t, true);
  useEffect(() => { const no = voz.oir(x => { setV(x); if (x.on) { setQ(x.txt); if (!x.txt) setR(null); } }); setV(voz.estado()); return () => { no(); voz.para(true); entra = () => {}; }; }, []);
  const escribe = t => { voz.para(true); voz.calla(); setQ(t); const x = !sigue && t.trim().length > 2 && contesta(st.estado(), t); setR(x ? (x.no ? null : { ...x, l: x.l?.map(n => n.id) }) : null); };
  const toca = () => { if (v.on) voz.para(); else { setR(null); setQ(''); voz.escucha(t => entra(t)); } }, l = (r?.l || []).map(id => st.nota(s, id)).filter(Boolean).slice(0, 3);
  return html`<${Hoja} cierra=${() => { voz.calla(); cierra(); }}><form class="preg habla" onSubmit=${e => { e.preventDefault(); if (q.trim()) { voz.para(true); inp.current.blur(); responde(q, false); } }}><input id="pregunta" ref=${inp} value=${q} onFocus=${() => v.on && voz.para(true)} onInput=${e => escribe(e.target.value)} placeholder=${v.on ? 'Te escucho…' : 'Escribe o toca el micro'} aria-label="Preguntar o pedir algo" autocomplete="off" enterkeyhint="go"/>
    <button type="button" class=${'mic ' + (v.on ? 'on' : '')} aria-pressed=${v.on} aria-label=${v.on ? 'Terminar' : 'Hablar'} onClick=${toca}><${I} n=${v.on ? 'ok' : 'micro'} t="28" g="2.300"/></button></form>
    ${r ? html`<div class="res" aria-live="polite"><div style="display:flex;gap:12px;align-items:center">${r.q && html`<${Cara} q=${r.q} t="56"/>`}<p class="dijo">${r.t}</p></div>${l.map(n => html`<${Fila} key=${n.id} n=${n} on=${() => va('nota-' + n.id)}/>`)}${r.b && html`<button class="bt w" style="margin-top:8px" onClick=${() => va(r.b[1])}>${r.b[0]}</button>`}</div>`
      : v.err ? html`<div class="res"><p class="dijo" role="alert">${v.err}</p></div>` : html`<div class="sug">${sugiere(s.yo).map(x => html`<button onClick=${() => { voz.para(true); responde(x, false); }}>${x}</button>`)}</div>`}
    <button type="button" class="bt s w" aria-pressed=${voz.muda()} onClick=${() => voz.silencia(!voz.muda())}>${voz.muda() ? 'Contestar en voz alta' : 'Contestar en silencio'}</button></${Hoja}>`;
}
const sugiere = yo => yo === 'jonathan' ? ['¿Cómo va Nordika?', '¿Qué tengo mañana?', 'Pedidos en marcha', 'Incidencias'] : GENTE[yo].tarea ? ['¿Qué me toca?', '¿Qué no llega?', 'Material'] : ['¿Qué no llega?', 'Próximo camión', '¿Dónde hay atasco?', 'Incidencias', 'Máquinas paradas'];

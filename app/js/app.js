import { html, render, useState, useEffect, useRef, I, Obj, Letra, Hoja, Fila, Cara, Anillo, ir, ruta, num, SECC } from './ui.js';
import { GENTE, APARADORAS, CLIENTES, TAREA, nomDia, nomFecha, iso } from './datos.js';
import * as st from './store.js';
import * as nube from './nube.js';
import { Hoy, Prioridades, Fabrica, Seccion, Nota, Negocio, Avisos } from './direccion.js';
import { Puesto } from './puesto.js';
import { Ruta, Parada, Casa } from './reparto.js';
import { Calendario, eventos } from './calendario.js';
import { Carga, Material, Pedidos, Estudio } from './oficina.js';
import { Marcha, Pedido, Clientes, Cliente } from './comercial.js';
const TAB = { hoy: 'Hoy', prioridades: 'Prioridades', fabrica: 'Fábrica', negocio: 'Negocio', marcha: 'Pedidos', ruta: 'Ruta', pedidos: 'Pedidos', clientes: 'Clientes', estudio: 'Estudio', carga: 'Carga', calendario: 'Calendario', puesto: 'Trabajo', material: 'Material' };
const PADRE = { calendario: 'hoy', seccion: 'fabrica', nota: null, casa: 'ruta', parada: 'ruta', cliente: 'marcha', clientes: 'marcha', pedido: 'marcha' };
const nivel = o => o ? document.documentElement.setAttribute('data-o', '') : document.documentElement.removeAttribute('data-o');

/* ---------- entrada ---------- */
const IMG = { antonio: 'almacen', jaime: 'furgoneta', cati: 'faena', jonathan: 'casa', marina: 'vias', ruben: 'corte', juancarlos: 'corte', coronel: 'inyeccion', alhama: 'vulcanizado', jordi: 'embalaje', manolo: 'camion' };
const va = k => { location.hash = GENTE[k].tabs[0]; scrollTo(0, 0); };
const FALLO = { codigo: 'Ese código no vale o ha caducado', clave: 'La clave necesita 8 letras o números', perfil: 'Este usuario está desactivado' };
function Clave({ q, cierra }) {
  const [nuevo, setN] = useState(false), [mal, setMal] = useState(''), [va1, setVa] = useState(false);
  const manda = async e => {
    e.preventDefault(); if (va1) return; const f = new FormData(e.target), clave = f.get('clave'); setMal(''); setVa(true);
    try { if (nuevo) { await nube.activa(q, f.get('codigo'), clave); setN(false); } await st.abre(q, clave); va(q); }
    catch (x) { setMal(FALLO[x.message] || (x.estado === 400 ? 'La clave no es esa' : x.estado === 429 ? 'Demasiados intentos. Espera un minuto' : 'No hay conexión. Prueba otra vez')); setVa(false); }
  };
  return html`<${Hoja} cierra=${cierra} t=${GENTE[q].n}><form class="clave" onSubmit=${manda}><input type="text" name="username" autocomplete="username" value=${q} hidden/>
    ${nuevo && html`<label>Código<input name="codigo" required autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="8"/></label>`}
    <label>${nuevo ? 'Elige tu clave' : 'Clave'}<input key=${nuevo} name="clave" type="password" required minlength=${nuevo ? 8 : 1} autocomplete=${nuevo ? 'new-password' : 'current-password'}/></label>
    <p class="mal" role="alert">${mal}</p><button class="bt p g w" disabled=${va1}>${va1 ? 'Entrando…' : 'Entrar'}</button>
    <button type="button" class="bt w" onClick=${() => { setN(!nuevo); setMal(''); }}>${nuevo ? 'Ya tengo clave' : 'Primera vez u olvidé la clave'}</button></form></${Hoja}>`;
}
function Entrada() { const [q, setQ] = useState(null); return html`<main class="ent"><h1>¿Quién eres?</h1><div class="quien">${Object.entries(GENTE).map(([k, g], i) => html`<button key=${k} style=${`--i:${i}`} onClick=${() => nube.conectada ? setQ(k) : (st.entrar(k), va(k))}><b>${g.n}</b><small>${g.p}</small><${Obj} n=${IMG[k]}/></button>`)}</div>${!nube.conectada && html`<p style="margin-top:22px;color:var(--t2);font-size:15px">Datos de ejemplo</p>`}${q && html`<${Clave} key=${q} q=${q} cierra=${() => setQ(null)}/>`}</main>`; }
/* Dirección da a cada persona un código de un solo uso para su primera entrada. */
function Equipo({ cierra }) {
  const [l, setL] = useState(null), [c, setC] = useState({}), [mal, setMal] = useState(false); useEffect(() => { nube.equipo().then(r => setL(Object.fromEntries(r.map(x => [x.persona, x.activa]))), () => setMal(true)); }, []);
  const saca = async k => { setMal(false); try { const v = await nube.codigo(k); setC(x => ({ ...x, [k]: v })); } catch { setMal(true); } };
  return html`<${Hoja} cierra=${cierra} t="Equipo">${mal && html`<p class="mal" role="alert">No hay conexión. Prueba otra vez</p>`}${l && Object.entries(GENTE).map(([k, g]) => html`<div class="dato" key=${k}><${Letra} q=${k} n=${g.n} t="46"/><span><b>${g.n}</b><small>${c[k] ? 'Vale 7 días, una sola vez' : l[k] ? 'Ya entra' : 'Sin entrar'}</small></span>${c[k] ? html`<b class="cod">${c[k]}</b>` : html`<button class="bt m" aria-label=${'Código para ' + g.n} onClick=${() => saca(k)}>Código</button>`}</div>`)}</${Hoja}>`;
}

/* ---------- buscar y preguntar: una línea de respuesta y lo que hay que ver ---------- */
const limpio = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function contesta(s, texto) {
  const q = limpio(texto), viva = s.notas.filter(n => n.i < 5), tarde = l => l.filter(n => st.plan(s, n).e === 'tarde').sort((a, b) => st.plan(s, a).mar - st.plan(s, b).mar);
  const pd = q.match(/pedido\s*(\d{3})/); if (pd) { const p = st.enMarcha(s).find(x => x.id === pd[1]), e = s.pedidos.find(x => x.id === pd[1]); return p ? { t: `${CLIENTES[p.cli].n}, ${num(p.pares)} pares. Sale ${nomDia(p.d)}${p.e === 'tarde' ? ` y va ${st.horas(p.mar)} tarde` : ''}.`, l: p.l.slice(0, 3), b: ['Ver el pedido', 'pedido-' + p.id] } : { t: e ? `${CLIENTES[e.cli].n}, ${num(e.pares)} pares. Sin empezar.` : `No hay ningún pedido ${pd[1]}.` }; }
  const id = q.match(/\b(\d{3})(r?)\b/); if (id) { const n = st.nota(s, id[1] + id[2].toUpperCase()); if (n) { const p = st.plan(s, n), en = n.i === 1 && n.ap && !n.van ? 'casa de ' + APARADORAS[n.ap.q].c : SECC[st.donde(n)].n.toLowerCase(); return { t: `Está en ${en}. ${n.i >= 5 ? 'Lista para cargar' : p.e === 'tarde' ? 'Va ' + st.dice(p) : p.e === 'justo' ? 'Llega justo' : 'Llega a tiempo'}.`, l: [n] }; } return { t: `No hay ninguna nota ${id[1]}.` }; }
  const cl = Object.entries(CLIENTES).find(([, c]) => limpio(c.n).split(' ').some(w => w.length > 3 && q.includes(w)));
  if (cl) { const cam = Object.keys(s.camiones).find(c => s.camiones[c].cli === cl[0]), k = st.camion(s, cam), l = k.l.filter(n => n.i < 5), t = tarde(l); return { t: `Sale ${nomDia(k.d)} a las ${k.h}. Cargados ${k.car} de ${k.tot} bultos${t.length ? `; ${t.length} ${t.length > 1 ? 'notas no llegan' : 'nota no llega'}` : ''}.`, l: t.length ? t : l, b: ['Ver el camión', 'carga-' + cam] }; }
  if (/calendario|agenda|visita|feria|\bcita/.test(q)) { const e = eventos(s).find(x => x.tipo !== 'camion' && !x.ok && (x.fin || x.f) >= iso(new Date())); return { t: e ? `Lo próximo, ${nomFecha(e.f)}: ${[e.t, CLIENTES[e.cli]?.n].filter(Boolean).join(', ')}.` : 'No hay nada apuntado.', b: ['Ver el calendario', 'calendario'] }; }
  const ap = Object.keys(APARADORAS).find(a => q.includes(limpio(APARADORAS[a].c)) || q.includes(a)); if (ap) { const c = st.casa(s, ap), l = [...c.recoger, ...c.fase]; return { t: l.length ? `Tiene ${st.suma(l)} pares en casa${c.recoger.length ? `, ${st.suma(c.recoger)} terminados` : ''}.` : 'No tiene faena.', l, q: ap, b: ['Ver su ficha', 'casa-' + ap] }; }
  if (/maquina|\bparad|averia|\biny-/.test(q)) { const m = s.maquinas.filter(x => x.e === 'parada'); return { t: m.length ? `${m.map(x => x.id).join(' y ')} parada: ${m[0].por.toLowerCase()}.` : 'Ninguna máquina parada.', b: ['Ver inyección', 'seccion-inyeccion'] }; }
  if (/tarde|retras|llega|urgen|priori/.test(q)) { const l = tarde(viva); return { t: l.length ? `${l.length} ${l.length > 1 ? 'notas no llegan' : 'nota no llega'} al camión.` : 'Todo llega al camión.', l }; }
  if (/atasc|cuello|sobrecarg|mas carga/.test(q)) { const a = Object.keys(SECC).filter(k => k !== 'camion').map(k => [k, k === 'aparado' ? st.suma(st.enSec(s, k)) / SECC[k].cap : st.carga(s, k).d]).sort((x, y) => y[1] - x[1])[0]; return { t: `${SECC[a[0]].n}, con ${a[1].toFixed(1).replace('.', ',')} días de trabajo.`, l: st.enSec(s, a[0]).slice(0, 3), b: ['Ver la sección', 'seccion-' + a[0]] }; }
  if (/camion|carga|sale|bulto/.test(q)) { const k = st.camion(s, 'c1'); return { t: `${CLIENTES[k.cli].n}, ${nomDia(k.d)} a las ${k.h}. Faltan ${k.tot - k.car} bultos.`, b: ['Ver el camión', 'carga-c1'] }; }
  const mt = s.material.filter(m => limpio(m.n).split(' ').some(w => w.length > 3 && q.includes(w.slice(0, 5)))); if (mt.length || /material/.test(q)) { const m = mt.length ? mt : s.material.filter(x => x.q < x.min); return { t: m.length ? m.map(x => `${x.n}: ${num(x.q)}`).join('. ') + '.' : 'Nada por debajo del mínimo.', b: ['Ver material', 'material'] }; }
  const sec = Object.keys(SECC).find(k => q.includes(limpio(SECC[k].n))); if (sec) { const c = st.carga(s, sec); return { t: `${SECC[sec].n}: ${num(c.p)} pares en ${c.l.length} notas.`, l: c.l.slice(0, 3), b: ['Ver la sección', 'seccion-' + sec] }; }
  const m = s.notas.filter(n => q.length > 2 && limpio(n.m).includes(q)); if (m.length) return { t: `${m.length} ${m.length > 1 ? 'notas' : 'nota'}, ${num(st.suma(m))} pares.`, l: m.slice(0, 5) };
  return { t: 'No lo encuentro. Prueba con una nota, un cliente, una persona o una sección.' };
}
function Pregunta({ cierra }) {
  const s = st.estado(), [q, setQ] = useState(''), r = useRef(), res = q.trim().length > 2 && contesta(s, q); useEffect(() => { r.current.focus(); }, []);
  const va = h => { cierra(); ir(h); };
  return html`<${Hoja} cierra=${cierra}><form class="preg" onSubmit=${e => { e.preventDefault(); if (res?.l?.length === 1) va('nota-' + res.l[0].id); else if (res?.b) va(res.b[1]); }}><input id="pregunta" ref=${r} value=${q} onInput=${e => setQ(e.target.value)} placeholder="Nota, cliente, persona…" aria-label="Buscar o preguntar" autocomplete="off" enterkeyhint="search"/>${q && html`<button type="button" class="red" aria-label="Borrar" onClick=${() => { setQ(''); r.current.focus(); }}><${I} n="x" t="20"/></button>`}</form>
    ${res ? html`<div class="res" aria-live="polite"><div style="display:flex;gap:12px;align-items:center">${res.q && html`<${Cara} q=${res.q} t="56"/>`}<p class="dijo">${res.t}</p></div>${res.l?.slice(0, 3).map(n => html`<${Fila} key=${n.id} n=${n} on=${() => va('nota-' + n.id)}/>`)}${res.b && html`<button class="bt w" style="margin-top:8px" onClick=${() => va(res.b[1])}>${res.b[0]}</button>`}</div>`
      : html`<div class="sug">${['¿Qué no llega?', 'Próximo camión', 'Ana Belén', '¿Dónde hay atasco?', 'Máquinas paradas'].map(x => html`<button onClick=${() => setQ(x)}>${x}</button>`)}</div>`}</${Hoja}>`;
}
function Perfil({ cierra, equipo }) {
  const [queda, setQueda] = useState(false), s = st.estado(), g = GENTE[s.yo]; return html`<${Hoja} cierra=${cierra} t=${g.n}><button class="dato" onClick=${() => st.tema(!s.oscuro)}><${I} n=${s.oscuro ? 'sol' : 'luna'}/><span><b>${s.oscuro ? 'Pasar a claro' : 'Pasar a oscuro'}</b></span></button>${nube.conectada ? html`${s.yo === 'antonio' && html`<button class="dato" onClick=${equipo}><${I} n="clientes"/><span><b>Equipo</b><small>Dar acceso a cada persona</small></span></button>`}<button class="dato" onClick=${async () => { if (await st.sal()) cierra(); else setQueda(true); }}><${I} n="clientes"/><span><b>Cerrar sesión</b>${queda && html`<small class="mal" role="alert">Quedan cambios sin enviar. Espera a tener conexión</small>`}</span></button>` : html`<button class="dato" onClick=${() => { st.entrar(null); cierra(); }}><${I} n="clientes"/><span><b>Cambiar de persona</b></span></button><button class="dato" onClick=${() => { st.reinicia(); cierra(); }}><${I} n="des"/><span><b>Volver a los datos de ejemplo</b></span></button>`}</${Hoja}>`;
}
/* ---------- marco ---------- */
function App() {
  const [, f] = useState(0), [h, setH] = useState(null); useEffect(() => { const x = () => f(v => v + 1), y = () => { scrollTo(0, 0); setH(null); x(); }; const no = st.oir(x); x(); addEventListener('hashchange', y); return () => { no(); removeEventListener('hashchange', y); }; }, []);
  const s = st.estado(), g = s.yo && GENTE[s.yo], t = st.tostada(); nivel(s.oscuro);
  const ult = useRef(); if (!g) return html`<${Entrada}/>`;
  const red = st.red(); if (red === 'carga') return html`<main class="ent"><p role="status">Cargando…</p></main>`;
  let [v, a] = ruta(); if (!v || !(v in TAB || v in PADRE)) v = g.tabs[0];
  if (v === 'puesto' && !g.tarea) v = g.tabs[0];
  if (g.tabs.includes(v)) ult.current = v; const tab = g.tabs.includes(v) ? v : g.tabs.includes(PADRE[v]) ? PADRE[v] : ult.current || g.tabs[0], solo = g.tabs.length < 2, n = st.avisosDe(s).length;
  const der = html`${solo && html`<button class="red" aria-label="Buscar" onClick=${() => setH('busca')}><${I} n="lupa"/></button>`}<button class="red" aria-label=${`Avisos: ${n}`} onClick=${() => setH('avisos')}><${I} n="campana"/>${n > 0 && html`<span class="glo" key=${n}>${n}</span>`}</button><button aria-label="Tu perfil" onClick=${() => setH('perfil')}><${Letra} q=${s.yo} n=${g.n} t="46"/></button>`;
  const V = { hoy: Hoy, prioridades: Prioridades, fabrica: Fabrica, negocio: Negocio, ruta: Ruta, puesto: Puesto, material: Material, pedidos: Pedidos, marcha: Marcha, clientes: Clientes, estudio: Estudio, calendario: Calendario }[v];
  const pan = v === 'nota' ? html`<${Nota} key=${a} id=${a}/>` : v === 'seccion' && SECC[a] ? html`<${Seccion} key=${a} k=${a}/>` : v === 'casa' && APARADORAS[a] ? html`<${Casa} q=${a}/>` : v === 'cliente' && CLIENTES[a] ? html`<${Cliente} k=${a}/>` : v === 'pedido' ? html`<${Pedido} key=${a} id=${a}/>` : v === 'parada' ? html`<${Parada} key=${s.ruta.i}/>` : v === 'carga' ? html`<${Carga} c=${a} der=${der}/>` : V ? html`<${V} der=${der}/>` : html`<${Hoy} der=${der}/>`;
  const oculto = v === 'parada', i = g.tabs.indexOf(tab), anch = innerWidth >= 900;
  return html`${(red === 'sin' || red === 'lento') && html`<p class="sinred" role="status">${red === 'sin' ? 'Sin conexión. Se enviará solo' : 'Enviando…'}</p>`}<main class=${'pan ' + (solo ? 'solo' : '')} style=${solo || oculto ? '--nav:0px' : ''}>${pan}</main>
    ${!solo && !oculto && html`<nav class="nav" aria-label="Secciones"><div class="caps cris"><span class="gota" style=${anch ? `translate:0 ${i * 100}%` : `width:calc((100% - 10px)/${g.tabs.length});translate:${i * 100}% 0`}/>${g.tabs.map(x => html`<button key=${x} class=${x === tab ? 'on' : ''} aria-current=${x === tab ? 'page' : null} onClick=${() => { if (v === x) scrollTo({ top: 0, behavior: 'smooth' }); else ir(x); }}><${I} n=${x} t="25" g=${x === tab ? 2.4 : 2}/>${TAB[x]}</button>`)}</div><button class="busca cris" aria-label="Buscar o preguntar" onClick=${() => setH('busca')}><${I} n="lupa" t="27" g="2.300"/></button></nav>`}
    ${h === 'avisos' && html`<${Avisos} cierra=${() => setH(null)}/>`}${h === 'busca' && html`<${Pregunta} cierra=${() => setH(null)}/>`}${h === 'perfil' && html`<${Perfil} cierra=${() => setH(null)} equipo=${() => setH('equipo')}/>`}${h === 'equipo' && html`<${Equipo} cierra=${() => setH(null)}/>`}
    ${t && html`<div class="tos" role="status" key=${t.k}><span onClick=${st.cierra}>${t.m}</span>${t.des && html`<button onClick=${st.deshacer}><${I} n="des" t="19"/>Deshacer</button>`}</div>`}`;
}
render(html`<${App}/>`, document.getElementById('app'));
addEventListener('resize', () => dispatchEvent(new Event('ancho')));
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});

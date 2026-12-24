import { html, render, useState, useEffect, useRef, I, Obj, Letra, Hoja, Fila, Cara, Anillo, ir, ruta, num, SECC } from './ui.js';
import { GENTE, APARADORAS, CLIENTES } from './datos.js';
import * as st from './store.js';
import * as nube from './nube.js';
import { Hoy, Prioridades, Fabrica, Seccion, Nota, Negocio, Avisos } from './direccion.js';
import { Puesto } from './puesto.js';
import { Ruta, Parada, Casa } from './reparto.js';
import { Calendario } from './calendario.js';
import { Equipo, Persona } from './equipo.js';
import { Asistente, pregunta } from './asistente.js';
import { Carga, Material, Pedidos, Estudio } from './oficina.js';
import { Marcha, Pedido, Clientes, Cliente } from './comercial.js';
const TAB = { hoy: 'Hoy', prioridades: 'Prioridades', fabrica: 'Fábrica', negocio: 'Negocio', marcha: 'Pedidos', ruta: 'Ruta', pedidos: 'Pedidos', clientes: 'Clientes', estudio: 'Estudio', carga: 'Carga', calendario: 'Calendario', puesto: 'Trabajo', material: 'Material' };
const SOLO = { equipo: ['antonio'], persona: ['antonio'] };
const PADRE = { equipo: 'hoy', persona: 'hoy', calendario: 'hoy', seccion: 'fabrica', nota: null, casa: 'ruta', parada: 'ruta', cliente: 'marcha', clientes: 'marcha', pedido: 'marcha' };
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
function Entrada() { const [q, setQ] = useState(null); return html`<main class="ent"><h1>¿Quién eres?</h1><div class="quien">${Object.entries(GENTE).map(([k, g], i) => html`<button key=${k} style=${`--i:${i}`} onClick=${() => nube.conClave ? setQ(k) : (st.entrar(k), va(k))}><b>${g.n}</b><small>${g.p}</small><${Obj} n=${IMG[k]}/></button>`)}</div>${!nube.conClave && html`<p style="margin-top:22px;color:var(--t2);font-size:15px">Datos de ejemplo</p>`}${q && html`<${Clave} key=${q} q=${q} cierra=${() => setQ(null)}/>`}</main>`; }

function Perfil({ cierra }) {
  const [queda, setQueda] = useState(false), s = st.estado(), g = GENTE[s.yo]; return html`<${Hoja} cierra=${cierra} t=${g.n}><button class="dato" onClick=${() => st.tema(!s.oscuro)}><${I} n=${s.oscuro ? 'sol' : 'luna'}/><span><b>${s.oscuro ? 'Pasar a claro' : 'Pasar a oscuro'}</b></span></button>${s.yo === 'antonio' && html`<button class="dato" onClick=${() => { cierra(); ir('equipo'); }}><${I} n="clientes"/><span><b>Equipo</b><small>Qué tiene cada persona</small></span></button>`}${nube.conClave ? html`<button class="dato" onClick=${async () => { if (await st.sal()) cierra(); else setQueda(true); }}><${I} n="clientes"/><span><b>Cerrar sesión</b>${queda && html`<small class="mal" role="alert">Quedan cambios sin enviar. Espera a tener conexión</small>`}</span></button>` : html`<button class="dato" onClick=${() => { st.entrar(null); cierra(); }}><${I} n="clientes"/><span><b>Cambiar de persona</b></span></button>${!nube.abierta && html`<button class="dato" onClick=${() => { st.reinicia(); cierra(); }}><${I} n="des"/><span><b>Volver a los datos de ejemplo</b></span></button>`}`}</${Hoja}>`;
}
/* ---------- marco ---------- */
function App() {
  const [, f] = useState(0), [h, setH] = useState(null); useEffect(() => { const x = () => f(v => v + 1), y = () => { scrollTo(0, 0); setH(null); x(); }; const no = st.oir(x); x(); addEventListener('hashchange', y); return () => { no(); removeEventListener('hashchange', y); }; }, []);
  const s = st.estado(), g = s.yo && GENTE[s.yo], t = st.tostada(); nivel(s.oscuro);
  const ult = useRef(); if (!g) return html`<${Entrada}/>`;
  const red = st.red(); if (red === 'carga') return html`<main class="ent"><p role="status">Cargando…</p></main>`;
  let [v, a] = ruta(); if (!v || !(v in TAB || v in PADRE) || SOLO[v] && !SOLO[v].includes(s.yo)) v = g.tabs[0];
  if (v === 'puesto' && !g.tarea) v = g.tabs[0];
  if (g.tabs.includes(v)) ult.current = v; const tab = g.tabs.includes(v) ? v : g.tabs.includes(PADRE[v]) ? PADRE[v] : ult.current || g.tabs[0], solo = g.tabs.length < 2, n = st.avisosDe(s).length;
  const der = html`${solo && html`<button class="red" aria-label="Hablar o buscar" onClick=${() => { pregunta(); setH('busca'); }}><${I} n="micro"/></button>`}<button class="red" aria-label=${`Avisos: ${n}`} onClick=${() => setH('avisos')}><${I} n="campana"/>${n > 0 && html`<span class="glo" key=${n}>${n}</span>`}</button><button aria-label="Tu perfil" onClick=${() => setH('perfil')}><${Letra} q=${s.yo} n=${g.n} t="46"/></button>`;
  const V = { hoy: Hoy, prioridades: Prioridades, fabrica: Fabrica, negocio: Negocio, ruta: Ruta, puesto: Puesto, material: Material, pedidos: Pedidos, marcha: Marcha, clientes: Clientes, estudio: Estudio, calendario: Calendario }[v];
  const pan = v === 'nota' ? html`<${Nota} key=${a} id=${a}/>` : v === 'seccion' && SECC[a] ? html`<${Seccion} key=${a} k=${a}/>` : v === 'casa' && APARADORAS[a] ? html`<${Casa} q=${a}/>` : v === 'cliente' && CLIENTES[a] ? html`<${Cliente} k=${a}/>` : v === 'pedido' ? html`<${Pedido} key=${a} id=${a}/>` : v === 'equipo' ? html`<${Equipo} der=${der}/>` : v === 'persona' ? html`<${Persona} key=${a} k=${a}/>` : v === 'parada' ? html`<${Parada} key=${s.ruta.i}/>` : v === 'carga' ? html`<${Carga} c=${a} der=${der}/>` : V ? html`<${V} der=${der}/>` : html`<${Hoy} der=${der}/>`;
  const oculto = v === 'parada', i = g.tabs.indexOf(tab), anch = innerWidth >= 900;
  return html`${(red === 'sin' || red === 'lento') && html`<p class="sinred" role="status">${red === 'sin' ? 'Sin conexión. Se enviará solo' : 'Enviando…'}</p>`}<main class=${'pan ' + (solo ? 'solo' : '')} style=${solo || oculto ? '--nav:0px' : ''}>${pan}</main>
    ${!solo && !oculto && html`<nav class="nav" aria-label="Secciones"><div class="caps cris"><span class="gota" style=${anch ? `translate:0 ${i * 100}%` : `width:calc((100% - 10px)/${g.tabs.length});translate:${i * 100}% 0`}/>${g.tabs.map(x => html`<button key=${x} class=${x === tab ? 'on' : ''} aria-current=${x === tab ? 'page' : null} onClick=${() => { if (v === x) scrollTo({ top: 0, behavior: 'smooth' }); else ir(x); }}><${I} n=${x} t="25" g=${x === tab ? 2.4 : 2}/>${TAB[x]}</button>`)}</div><button class="busca cris" aria-label="Hablar o buscar" onClick=${() => { pregunta(); setH('busca'); }}><${I} n="micro" t="29" g="2.200"/></button></nav>`}
    ${h === 'avisos' && html`<${Avisos} cierra=${() => setH(null)}/>`}${h === 'busca' && html`<${Asistente} cierra=${() => setH(null)}/>`}${h === 'perfil' && html`<${Perfil} cierra=${() => setH(null)}/>`}
    ${t && html`<div class="tos" role="status" key=${t.k}><span onClick=${st.cierra}>${t.m}</span>${t.des && html`<button onClick=${st.deshacer}><${I} n="des" t="19"/>Deshacer</button>`}</div>`}`;
}
render(html`<${App}/>`, document.getElementById('app'));
addEventListener('resize', () => dispatchEvent(new Event('ancho')));
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});

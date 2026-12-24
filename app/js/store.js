// Estado único de la app. Todas las pantallas leen de aquí, así ninguna cifra puede discrepar.
// Sin servidor se guarda en este móvil. Con servidor, cada cambio se ve al momento, se envía y se une con lo de los demás.
import { inicio, SECC, TAREA, JEFE, GENTE, APARADORAS } from './datos.js';
import * as nube from './nube.js';
import { mezcla, igual } from './mezcla.js';
const K = nube.abierta ? 'lollans-app-3' : nube.conectada ? 'lollans-app-2' : 'lollans-app-1', KN = nube.abierta ? 'lollans-nube-3' : 'lollans-nube-1', oyentes = new Set();
const lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, pone = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); } catch {} };
const leer = () => { const x = lee(K); return x && x.v === 1 ? x : null; };
const guardar = () => { pone(K, S); if (nube.conectada) { pone(KN, N); if (N.base || N.vacio) enviaPronto(); } };
/* Los días de los camiones y de las aparadoras avanzan solos con el calendario. */
const DIA = 864e5, fecha = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DIA; };
// Los camiones cuentan días laborables: el fin de semana no los acerca. (El día 0 de la cuenta fue jueves.)
const labor = (a, b) => { let n = 0; for (let x = a + 1; x <= b; x++) if ((x + 4) % 7 % 6) n++; return n; };
// Datos guardados antes de que hubiera calendario y número de pedido: eran los de ejemplo, se completan con ellos.
const completa = s => { if (s.citas) return s; const i = inicio(), ped = Object.fromEntries(i.notas.map(n => [n.id, n.ped])); return { ...s, citas: i.citas, logos: s.logos || {}, notas: s.notas.map(n => ({ ...n, ped: n.ped || ped[n.id] || ped[n.rep] })) }; };
const alDia = s => { s = completa(s); const h = fecha(), k = h - (s.dia ?? h); if (s.dia === h || k < 0) return s; s = structuredClone(s); s.dia = h; if (k) { const l = labor(h - k, h); Object.values(s.camiones).forEach(c => { c.d = Math.max(0, c.d - l); }); s.notas.forEach(n => { if (n.ap) n.ap.d += k; }); } return s; };
let S = alDia(leer() || inicio()), previo = null, tras = null, aviso = null, reloj;
export const estado = () => S, tostada = () => aviso;
export const oir = f => (oyentes.add(f), () => oyentes.delete(f));
const emite = () => oyentes.forEach(f => f());
export function act(fn, msg) {
  previo = S; S = structuredClone(alDia(S)); const r = fn(S); tras = S; guardar();
  if (msg) { aviso = { m: typeof msg === 'function' ? msg(S, previo) : msg, k: Date.now(), des: true }; clearTimeout(reloj); reloj = setTimeout(cierra, 4600); } else aviso = null;
  emite(); return r;
}
export const cierra = () => { aviso = null; emite(); };
// Deshace solo lo mío, aunque entre tanto haya entrado algo de otra persona.
export const deshacer = () => { if (!previo) return; S = mezcla(tras, alDia(previo), S); previo = null; guardar(); cierra(); };
export const reinicia = () => { const { yo, oscuro } = S; S = alDia({ ...inicio(), yo, oscuro }); previo = null; guardar(); cierra(); };

/* ---------- servidor ---------- */
// N: última versión común (base, rev), envío a medias (op, va) y si el servidor estaba vacío.
let N = nube.conectada && lee(KN) || { base: null, rev: -1 }, ocupado = false, tEnvia, fallo = false, desde = 0;
const parte = ({ yo, oscuro, ...x }) => x, pinta = p => { const { yo, oscuro } = S; S = { ...p, yo, oscuro }; };
const pendiente = () => !!N.op || !!N.vacio || !!N.base && !igual(parte(S), N.base);
export const red = () => !nube.conectada ? 'local' : !N.base && !N.vacio ? (fallo ? 'sin' : 'carga') : fallo ? 'sin' : pendiente() && desde && Date.now() - desde > 6000 ? 'lento' : 'bien';
const quita = p => { const h = Date.now() - 7 * DIA; return { ...p, avisos: p.avisos.filter(a => !(a.ok < h)), notas: p.notas.map(n => n.log?.length > 60 ? { ...n, log: n.log.slice(0, 60) } : n) }; };
// Dos tareas de la misma nota terminadas a la vez en dos móviles: la nota pasa igualmente.
const repasa = () => { const l = S.notas.filter(n => { const t = tareasDe(donde(n)); return t.length && t.every(k => n.t[k]?.e === 'hecho'); }); if (l.length) { S = structuredClone(S); l.forEach(n => pasa(S, nota(S, n.id))); } };
function une(base, suyo, rev) { suyo = alDia(suyo); pinta(base ? mezcla(alDia(base), parte(alDia(S)), suyo) : suyo); N = { base: suyo, rev }; repasa(); }
const enviaPronto = () => { desde ||= Date.now(); clearTimeout(tEnvia); tEnvia = setTimeout(gira, 250); };
let repite = false;
async function gira() {
  if (!nube.dentro()) return; if (ocupado) { repite = true; return; } ocupado = true; const antes = S;
  try {
    if (!N.op) { const [r] = await nube.lee(N.rev); if (r && !r.payload.notas) { N = { base: null, rev: r.revision, vacio: true }; pinta(parte(alDia(inicio()))); } else if (r) une(N.base, r.payload, r.revision); else if (!N.base && !N.vacio) throw new Error('permiso'); }
    for (let k = 0; k < 5 && pendiente(); k++) {
      if (!N.op) { N.va = quita(parte(S)); N.op = crypto.randomUUID(); pone(KN, N); }
      const r = await nube.escribe(N.rev, N.va, N.op); une(r.ok ? N.va : N.base, r.payload, r.revision);
    }
    fallo = false; if (!pendiente()) desde = 0;
  } catch (e) { if (e instanceof nube.Fuera) S = { ...S, yo: null }; else fallo = true; }
  ocupado = false; pone(K, S); pone(KN, N); if (S !== antes || red() !== visto) { visto = red(); emite(); }
  if (repite) { repite = false; gira(); }
}
let visto;
export async function abre(p, clave) { await nube.entra(p, clave); S = { ...S, yo: p }; await gira(); emite(); }
// Al salir no se pierde nada: si queda algo sin enviar, no se cierra.
export async function sal() { if (pendiente()) { await gira(); if (pendiente()) return false; } await nube.sale(); N = { base: null, rev: -1 }; S = { ...alDia(inicio()), yo: null, oscuro: S.oscuro }; previo = null; pone(K, S); pone(KN, N); emite(); return true; }
if (nube.conectada) {
  S = { ...S, yo: nube.dentro() ? nube.persona() : null }; gira();
  setInterval(() => { if (!document.hidden) gira(); }, 4000);
  document.addEventListener('visibilitychange', gira); addEventListener('online', gira);
}

/* ---------- lecturas ---------- */
export const pasos = n => ['corte', 'aparado', n.ruta, 'vias', 'embalaje', 'camion'];
export const donde = n => pasos(n)[n.i];
export const nota = (s, id) => s.notas.find(n => n.id === id);
export const enSec = (s, sec) => s.notas.filter(n => donde(n) === sec && !n.fuera);
export const suma = l => l.reduce((a, n) => a + n.pares, 0);
export const hechos = (n, t) => { const x = n.t[t]; return !x ? 0 : x.e === 'hecho' ? n.pares : Object.values(x.h).reduce((a, b) => a + b, 0); };
export const tareasDe = sec => Object.keys(TAREA).filter(t => TAREA[t].s === sec);
export function avance(n) {
  const sec = donde(n); if (sec === 'camion') return 0; if (sec === 'aparado') return n.van ? .95 : n.ap ? n.ap.f / 5 * .9 : 0;
  const ts = tareasDe(sec); return ts.reduce((a, t) => a + hechos(n, t) / n.pares, 0) / ts.length;
}
const pend = n => n.pares * (1 - (donde(n) === 'aparado' ? 0 : avance(n)));
export const carga = (s, sec) => { const l = enSec(s, sec), p = suma(l); return { l, p, d: SECC[sec].cap ? l.reduce((a, n) => a + pend(n), 0) / SECC[sec].cap : 0 }; };
// Días que faltan para acabar la nota: lo suyo más lo que tiene delante en cada sección.
export function plan(s, n) {
  const ps = pasos(n), dias = s.camiones[n.cam].d, dur = [];
  for (let k = 0; k < 5; k++) {
    const sec = ps[k], cap = SECC[sec].cap;
    if (sec === 'aparado') { dur.push(k < n.i ? 2.5 : n.i === 1 && n.van ? .1 : n.i === 1 && n.ap ? (n.ap.f >= 5 ? .5 : (5 - n.ap.f) / 5 * 2.5) : n.rep ? 1 : 3.5); continue; }
    if (k < n.i) { dur.push(n.pares / cap); continue; }
    const l = enSec(s, sec);
    if (k === n.i) dur.push((pend(n) + l.slice(0, l.indexOf(n)).reduce((a, x) => a + pend(x), 0)) / cap);
    else dur.push((n.pares + (n.vip ? 0 : .4 * l.reduce((a, x) => a + pend(x), 0))) / cap);
  }
  const eta = dur.slice(n.i).reduce((a, b) => a + b, 0), mar = n.i >= 5 ? 9 : dias - eta, pos = n.i + Math.min(.95, avance(n));
  let T = dias, k = 4, debe = pos;
  if (mar < 0) { while (k > n.i && T >= dur[k]) T -= dur[k--]; debe = k + 1 - T / dur[k]; if (k === n.i) debe = pos + (n.i + 1 - pos) * (1 - T / dur[k]); } else debe = Math.max(0, pos - mar * .5);
  return { eta, mar, pos, debe, dias, e: n.i >= 5 || mar >= .5 ? 'bien' : mar < 0 ? 'tarde' : 'justo' };
}
export const horas = d => { const a = Math.abs(d); if (a < 1) { const h = Math.max(1, Math.round(a * 8)); return h + ' h'; } const r = Math.round(a); return r + (r === 1 ? ' día' : ' días'); };
export const dice = p => p.e === 'tarde' ? horas(p.mar) + ' tarde' : p.e === 'justo' ? 'Justo' : 'Llega';
export const avisosDe = (s, yo = s.yo) => s.avisos.filter(a => a.para.includes(yo) && !a.ok);
export const decide = a => a.tipo !== 'pasa' && a.tipo !== 'info';
export const bultos = n => Math.ceil(n.pares / 12);
export const camion = (s, c) => { const l = s.notas.filter(n => n.cam === c && !n.fuera); return { ...s.camiones[c], id: c, l, tot: l.reduce((a, n) => a + bultos(n), 0), car: l.reduce((a, n) => a + (n.car || 0), 0) }; };
export const casa = (s, q) => ({ q, ...APARADORAS[q], recoger: s.notas.filter(n => n.i === 1 && n.ap?.q === q && n.ap.f >= 5 && !n.van), fase: s.notas.filter(n => n.i === 1 && n.ap?.q === q && n.ap.f < 5), dejar: s.notas.filter(n => n.i === 1 && !n.ap && n.para === q) });
// Pedidos en marcha: las notas de un mismo pedido, con lo peor primero.
export function enMarcha(s) {
  const g = new Map(); s.notas.filter(n => !n.fuera).forEach(n => { const k = n.ped || n.cam; g.set(k, [...g.get(k) || [], n]); });
  return [...g].map(([id, l]) => {
    const c = s.camiones[l[0].cam], own = l.filter(n => !n.rep), ps = l.filter(n => n.i < 5).map(n => plan(s, n)), mar = Math.min(9, ...ps.map(p => p.mar)), pares = suma(own), mod = new Map();
    own.forEach(n => { const m = mod.get(n.m) || { m: n.m, z: n.z, pares: 0 }; m.pares += n.pares; mod.set(n.m, m); });
    const ids = l.map(n => n.id), inc = [...s.avisos.filter(a => a.tipo === 'falta' && !a.ok && ids.includes(a.nota)).map(a => ({ k: a.id, nota: a.nota, t: `Faltan ${a.c} pares de la ${a.talla}`, d: `${nota(s, a.nota).m} · ${a.que}`, h: a.t })), ...l.filter(n => n.rep && n.i < 5).map(n => ({ k: n.id, nota: n.id, t: `Se repiten ${n.pares} pares`, d: `${n.m} · en ${SECC[donde(n)].n.toLowerCase()}` }))];
    return { id, num: l[0].ped || 'sin número', cam: l[0].cam, cli: l[0].cli || c.cli, d: c.d, h: c.h, l: [...l].sort((a, b) => a.i - b.i), pares, hechos: suma(own.filter(n => n.i >= 5)), av: own.reduce((a, n) => a + n.pares * (n.i >= 5 ? 1 : (n.i + avance(n)) / 5), 0) / pares, modelos: [...mod.values()], mar, e: mar < 0 ? 'tarde' : mar < .5 ? 'justo' : 'bien', listo: !ps.length, inc };
  }).sort((a, b) => a.mar - b.mar || a.d - b.d);
}
export const cola = (s, t) => enSec(s, TAREA[t].s).filter(n => n.t[t]?.e !== 'hecho');
export const msDe = x => (x?.ms || 0) + (x?.e === 'marcha' ? Date.now() - x.t0 : 0);

/* ---------- acciones ---------- */
let c = 0; const nuevo = (s, a) => s.avisos.unshift({ id: 'n' + Date.now() + c++ + Math.random().toString(36).slice(2, 6), t: Date.now(), de: s.yo && GENTE[s.yo].n, ...a });
const apunta = (s, n, m) => n.log.unshift({ t: Date.now(), q: s.yo ? GENTE[s.yo].n : '', m });
const pasa = (s, n) => { n.i++; const a = donde(n); apunta(s, n, 'Pasa a ' + SECC[a].n); s.notas.push(...s.notas.splice(s.notas.indexOf(n), 1)); if (n.vip) alFrente(s, n); nuevo(s, { tipo: 'pasa', nota: n.id, a, para: JEFE[a].filter(p => p !== s.yo) }); };
const alFrente = (s, n) => { s.notas.splice(s.notas.indexOf(n), 1); const l = s.notas.findIndex(x => donde(x) === donde(n)); s.notas.splice(l < 0 ? s.notas.length : l, 0, n); };
export const primero = id => act(s => { const n = nota(s, id); n.vip = true; alFrente(s, n); apunta(s, n, 'Va primero en ' + SECC[donde(n)].n); }, (s, a) => {
  const peor = s.notas.filter(x => x.id !== id && plan(s, x).e !== plan(a, nota(a, x.id)).e && plan(s, x).mar < plan(a, nota(a, x.id)).mar)[0];
  const p = plan(s, nota(s, id)); return `NF-${id} va primero · ${dice(p).toLowerCase()}` + (peor ? `. NF-${peor.id} queda ${plan(s, peor).e === 'tarde' ? 'tarde' : 'justo'}` : '');
});
export const quitaPrimero = id => act(s => { delete nota(s, id).vip; }, `NF-${id} vuelve a su turno`);
export const empezar = (id, t) => act(s => { cola(s, t).forEach(n => { const x = n.t[t]; if (x?.e === 'marcha' && n.id !== id) { x.ms = msDe(x); x.e = 'pausa'; } }); const n = nota(s, id), x = n.t[t] ||= { h: {}, ms: 0 }; x.e = 'marcha'; x.t0 = Date.now(); apunta(s, n, 'Empieza ' + TAREA[t].n.toLowerCase()); });
export const pausar = (id, t) => act(s => { const x = nota(s, id).t[t]; x.ms = msDe(x); x.e = 'pausa'; });
export const cuenta = (id, t, talla, v) => act(s => { const n = nota(s, id), max = n.s.find(x => x[0] === talla)[1]; n.t[t].h[talla] = Math.max(0, Math.min(max, v)); });
export const terminar = (id, t) => act(s => { const n = nota(s, id), x = n.t[t]; x.ms = msDe(x); x.e = 'hecho'; apunta(s, n, 'Termina ' + TAREA[t].n.toLowerCase()); if (tareasDe(TAREA[t].s).every(k => n.t[k]?.e === 'hecho')) pasa(s, n); });
export const falta = (id, talla, num, que) => act(s => { const n = nota(s, id); apunta(s, n, `Falta: ${num} pares de la ${talla}. ${que}`); nuevo(s, { tipo: 'falta', nota: id, talla, c: num, que, para: ['antonio', 'jaime', 'cati'] }); }, `Avisado: ${num} pares de la ${talla}`);
export const listo = (id, fn, msg) => act(s => { const a = s.avisos.find(x => x.id === id); if (a) a.ok = Date.now(); fn && fn(s, a); }, msg);
export const recortar = a => listo(a.id, s => { const o = nota(s, a.nota), id = o.id + 'R'; const ya = nota(s, id); if (ya) { ya.pares += a.c; ya.s.push([a.talla, a.c]); return; } s.notas.unshift({ ...o, id, pares: a.c, s: [[a.talla, a.c]], i: 0, t: {}, log: [], vip: true, ap: undefined, para: 'pilar', car: 0, rep: o.id }); nuevo(s, { tipo: 'pasa', nota: id, a: 'corte', para: ['ruben', 'juancarlos'] }); }, `${a.c} pares a corte, los primeros`);
export const aRuta = a => listo(a.id, s => { const q = nota(s, a.nota).ap?.q, o = s.ruta.orden, k = o.indexOf(q); if (k > s.ruta.i) { o.splice(k, 1); o.splice(s.ruta.i, 0, q); } }, s => `${APARADORAS[nota(s, a.nota).ap.q].c} es la próxima parada`);
export const pideMat = (id, av) => act(s => { s.material.find(m => m.id === id).pedido = true; s.avisos.forEach(a => { if (a.mat === id) a.ok = Date.now(); }); }, 'Pedido al proveedor');
export const mueveMat = (id, d) => act(s => { const m = s.material.find(x => x.id === id); m.q = Math.max(0, m.q + d); if (d > 0) delete m.pedido; });
export const cargar = (id, d) => act(s => { const n = nota(s, id); n.car = Math.max(0, Math.min(bultos(n), (n.car || 0) + d)); const k = camion(s, n.cam); if (k.car >= k.tot) s.avisos.forEach(a => { if (a.tipo === 'camion' && a.cam === n.cam) a.ok = Date.now(); }); });
export const lanzar = id => act(s => { const p = s.pedidos.find(x => x.id === id); s.pedidos = s.pedidos.filter(x => x !== p); const base = inicio().notas[0], num = String(Math.max(...s.notas.map(n => parseInt(n.id))) + 1); const cur = [.1, .15, .2, .2, .2, .15]; let r = p.pares; const n = { ...base, id: num, ped: p.id, cli: p.cli, m: p.m, z: p.z, cam: p.cam, ruta: p.ruta, i: 0, pares: p.pares, para: 'reme', t: {}, log: [], s: [36, 37, 38, 39, 40, 41].map((t, i) => { const v = i === 5 ? r : Math.round(p.pares * cur[i] / 2) * 2; r -= v; return [t, v]; }) }; s.notas.push(n); apunta(s, n, 'Sale del pedido ' + p.id); nuevo(s, { tipo: 'pasa', nota: num, a: 'corte', para: ['ruben', 'juancarlos', 'antonio'] }); return num; }, 'En la cola de corte');
export const reclama = (id, k) => act(s => { s.pedidos.find(p => p.id === id).mat[k] = 2; }, `Reclamado: ${k}`);
export const llegaMat = (id, k) => act(s => { s.pedidos.find(p => p.id === id).mat[k] = 1; }, `Ha llegado: ${k}`);
export const tarea = id => act(s => { const t = s.tareas.find(x => x.id === id); t.e = (t.e + 1) % 3; });
export const nuevaTarea = n => act(s => { s.tareas.unshift({ id: Date.now(), n, q: GENTE[s.yo].n, img: 'almacen', e: 0 }); });
export const maquina = (id, e, por) => act(s => { const m = s.maquinas.find(x => x.id === id); m.e = e; m.por = por; m.t = Date.now(); if (e === 'parada') nuevo(s, { tipo: 'parada', maq: id, para: ['antonio', 'jaime', 'coronel'] }); else s.avisos.forEach(a => { if (a.maq === id) a.ok = Date.now(); }); }, e === 'parada' ? `${id} parada` : `${id} en marcha`);
export const avisaMec = a => listo(a.id, s => { s.maquinas.find(m => m.id === a.maq).mec = true; }, 'Jorge avisado');
/* reparto */
export const recoge = (id, cu) => act(s => { const n = nota(s, id); n.van = true; n.rec = cu; const f = n.s.filter(([t, v]) => cu[t] < v); apunta(s, n, 'Recogida a ' + APARADORAS[n.ap.q].c); f.forEach(([t, v]) => nuevo(s, { tipo: 'falta', nota: id, talla: t, c: v - cu[t], que: 'No estaba en casa de ' + APARADORAS[n.ap.q].c, para: ['antonio', 'cati'] })); });
export const deja = (id, d) => act(s => { const n = nota(s, id); n.ap = { q: n.para, d: 0, f: 0, vuelve: d }; apunta(s, n, 'Entregada a ' + APARADORAS[n.para].c); });
export const ponFase = (id, f) => act(s => { const n = nota(s, id); n.ap.f = f; apunta(s, n, f >= 5 ? 'Lista para recoger' : 'Aparado: fase ' + (f + 1)); });
export const sigueRuta = () => act(s => { s.ruta.i++; });
export const cierraRuta = rv => act(s => { s.notas.filter(n => n.van).forEach(n => { if (rv[n.id]) nuevo(s, { tipo: 'falta', nota: n.id, talla: n.s[0][0], c: rv[n.id], que: 'Defecto de aparado', para: ['antonio', 'cati'] }); delete n.van; pasa(s, n); }); s.ruta.i = 0; });
export const guardaDiseno = d => act(s => { s.disenos.unshift({ ...d, id: Date.now() }); }, 'Muestra guardada');
export const ponLogo = (k, x) => act(s => { (s.logos ||= {})[k] = x; }, 'Logotipo guardado');
export const avisa = m => { aviso = { m, k: Date.now() }; clearTimeout(reloj); reloj = setTimeout(cierra, 4600); emite(); };
export const guardaCita = ({ id, ...x }) => act(s => { const c = id && s.citas.find(y => y.id === id); if (c) Object.assign(c, x); else s.citas.push({ ...x, id: 'c' + Date.now() + Math.random().toString(36).slice(2, 6) }); }, id ? 'Cita cambiada' : 'Cita guardada');
export const borraCita = id => act(s => { s.citas = s.citas.filter(c => c.id !== id); }, 'Cita borrada');
export const citaHecha = id => act(s => { const c = s.citas.find(x => x.id === id); c.ok = !c.ok; });
export const entrar = yo => { if (nube.abierta) nube.soy(yo); act(s => { s.yo = yo; }); if (nube.abierta && yo) gira(); };
export const tema = o => act(s => { s.oscuro = o; });
export { SECC };

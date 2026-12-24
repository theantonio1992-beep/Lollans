import { html, useState, useEffect, useRef, I, Obj, Anillo, Cara, Letra, Chip, Cabeza, Fila, Tira, Hoja, ir, usarViaje, hace, num, SECC, Tic } from './ui.js';
import { APARADORAS, CLIENTES, FASES, GENTE, JEFE, ORDEN, OBJ, RITMO, SEMANAS, nomDia } from './datos.js';
import * as st from './store.js';
const { plan, dice, nota, camion, carga, donde, enSec } = st;

/* ---------- camión de perfil: cada caja pintada es carga real ---------- */
export function Camion({ k }) {
  const F = 4, C = 17, tot = F * C, ll = k.tot ? Math.floor(tot * k.car / k.tot) : 0;
  return html`<div class="cam"><svg viewBox="0 0 340 128" role="img" aria-label=${`${k.car} de ${k.tot} bultos cargados`}>
    <ellipse cx="170" cy="121" rx="160" ry="5" fill="currentColor" opacity=".09"/><rect x="4" y="96" width="310" height="9" rx="3" fill="#33474A"/>
    <rect x="4" y="8" width="252" height="88" rx="9" fill="var(--c)" stroke="var(--ln)" stroke-width="2.500"/>
    ${Array.from({ length: tot }, (_, i) => { const c = Math.floor(i / F), f = i % F; return html`<rect key=${i} class=${i < ll ? 'caja' : ''} style=${`--i:${i}`} x=${11 + c * 14.100} y=${74 - f * 20.500} width="12.300" height="18" rx="2.500" fill=${i < ll ? 'var(--k)' : 'var(--c2)'} opacity=${i < ll ? 1 - (c + f) % 3 * .13 : 1}/>`; })}
    <path d="M264 98V34q0-8 8-8h28q7 0 10 6l15 28q3 5 3 11v27z" fill="var(--p)"/><path d="M292 34h7q4 0 6 4l12 22h-25z" fill="#CFE6EC"/><rect x="318" y="78" width="10" height="7" rx="2" fill="#FFD9A8"/>
    ${[42, 72, 292].map(x => html`<g><circle cx=${x} cy="106" r="15" fill="#1E2C2E"/><circle cx=${x} cy="106" r="6.500" fill="#C9D3D3"/></g>`)}</svg></div>`;
}

/* ---------- avisos: cada tipo se dibuja con lo que ha pasado ---------- */
function visual(s, a) {
  if (a.tipo === 'camion') { const k = camion(s, a.cam); return { col: '', esc: html`<div style="width:min(100%,330px)"><${Camion} k=${k}/></div>`, t: k.car >= k.tot ? 'Camión completo' : `Faltan ${k.tot - k.car} bultos`, p: `${CLIENTES[k.cli].n} sale ${nomDia(k.d)} a las ${k.h}`, b: 'Ver la carga', ico: 'carga', f: () => ir('carga-' + a.cam), sigue: true }; }
  const n = a.nota && nota(s, a.nota); if (a.nota && !n) return null;
  if (a.tipo === 'recoger') { const q = APARADORAS[n.ap?.q] ? n.ap.q : 'ana'; return { col: 'a', esc: html`<${Cara} q=${q} t="136"/><${Anillo} n=${n} t="136"/>`, t: `${APARADORAS[q].c} tiene ${n.pares} pares terminados`, p: `NF-${n.id} · ${n.ap?.d ?? 0} días en su casa`, b: 'Pasar ahora por su casa', ico: 'ruta', f: () => st.aRuta(a) }; }
  if (a.tipo === 'parada') { const m = s.maquinas.find(x => x.id === a.maq), l = enSec(s, 'inyeccion'); return { col: 'r', esc: html`<span class="halo"></span><${Obj} n="inyeccion" w="200" c="quieto"/>`, t: `${a.maq} parada desde hace ${hace(m.t)}`, p: `${m.por}. Esperan ${num(st.suma(l))} pares`, b: 'Avisar a Jorge', ico: 'envia', f: () => st.avisaMec(a) }; }
  if (a.tipo === 'falta') return { col: 'r', esc: html`<${Anillo} n=${n} t="140"/><span class="gor" style="font-size:84px;color:var(--rd)">−${a.c}</span>`, t: `Faltan ${a.c} pares de la ${a.talla}`, p: `NF-${n.id} · ${a.que}${a.de ? ' · ' + a.de : ''}`, b: 'Volver a cortarlos', ico: 'des', f: () => st.recortar(a) };
  if (a.tipo === 'material') { const m = s.material.find(x => x.id === a.mat); return { col: 'a', esc: html`<div class="mat bajo" style="padding:0;background:none;width:170px"><div class="tubo" style="height:146px;margin:0"><i style=${`height:${m.q / m.max * 100}%`}/><u style=${`bottom:${m.min / m.max * 100}%`}/><span>${num(m.q)}</span></div></div>`, t: `Quedan ${num(m.q)} ${m.n[0].toLowerCase() + m.n.slice(1)}`, p: `El mínimo es ${num(m.min)}`, b: `Pedir ${num(m.max - m.q)}`, ico: 'envia', f: () => st.pideMat(m.id) }; }
  return null;
}
export function Mazo() {
  const s = st.estado(), [orden, setO] = useState([]), [sal, setS] = useState(''), x0 = useRef(null), el = useRef();
  let l = st.avisosDe(s).filter(st.decide).filter(a => visual(s, a)); l = [...l].sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
  const a = l[0]; if (!a) return html`<div class="nada"><i><${Tic} t="30"/></i>Nada pendiente</div>`;
  const v = visual(s, a);
  const fuera = (c, f) => { setS(c); setTimeout(() => { setS(''); f(); }, 290); };
  const luego = () => fuera('luego', () => setO(o => [...o.filter(x => x !== a.id), a.id]));
  const mueve = e => { if (x0.current === null) return; const d = Math.min(0, e.clientX - x0.current); el.current.style.translate = `${d}px 0`; el.current.style.rotate = d / 40 + 'deg'; };
  const suelta = e => { if (x0.current === null) return; const d = e.clientX - x0.current; x0.current = null; el.current.style.translate = el.current.style.rotate = ''; if (d < -90 && l.length > 1) luego(); };
  return html`<div class="mazo">${l.length > 2 && html`<span class="det"/>`}${l.length > 1 && html`<span class="det"/>`}
    <article key=${a.id} ref=${el} class=${`av ${v.col} ${sal}`} onPointerDown=${e => { if (!e.target.closest('button')) x0.current = e.clientX; }} onPointerMove=${mueve} onPointerUp=${suelta} onPointerCancel=${suelta}>
    <div class="esc">${v.esc}</div><h2>${v.t}</h2><p>${v.p}</p>
    <div class="dos"><button class="bt p" onClick=${() => v.sigue ? v.f() : fuera('sale', v.f)}>${v.b}</button>${l.length > 1 && html`<button class="bt" onClick=${luego}>Luego</button>`}</div></article></div>`;
}
export function Avisos({ cierra }) {
  const s = st.estado(), l = st.avisosDe(s), d = l.filter(st.decide), nov = l.filter(a => !st.decide(a) && nota(s, a.nota));
  return html`<${Hoja} t="Avisos" cierra=${cierra}>${!l.length && html`<div class="nada"><i><${Tic} t="30"/></i>Nada pendiente</div>`}
    ${d.map(a => { const v = visual(s, a), n = a.nota && nota(s, a.nota); return v && html`<div class="dato" key=${a.id}>${a.tipo === 'recoger' ? html`<${Cara} q=${n.ap?.q || 'ana'} t="58"/>` : n ? html`<${Anillo} n=${n} t="58"/>` : html`<${Obj} n=${a.tipo === 'camion' ? 'camion' : a.tipo === 'parada' ? 'inyeccion' : 'almacen'}/>`}<span><b>${v.t}</b><small>${v.p}</small></span><button class="red" style="background:var(--p);color:var(--pt)" aria-label=${v.b} title=${v.b} onClick=${() => { v.f(); if (v.sigue) cierra(); }}><${I} n=${v.ico}/></button></div>`; })}
    ${nov.length > 0 && html`<p class="lab">Ha llegado</p>`}${nov.map(a => { const n = nota(s, a.nota); return html`<div class="dato" key=${a.id}><${Anillo} n=${n} t="58"/><button style="flex:1;padding:6px 0" onClick=${() => { cierra(); ir('nota-' + n.id); }}><b>${n.m} a ${SECC[a.a]?.n.toLowerCase()}</b><small>NF-${n.id} · ${num(n.pares)} pares · ${a.de || ''} ${hace(a.t)}</small></button><button class="red" aria-label="Visto" onClick=${() => st.listo(a.id)}><${I} n="ok"/></button></div>`; })}</${Hoja}>`;
}

/* ---------- Hoy ---------- */
export function Hoy({ der }) {
  const s = st.estado(), f = new Date(), txt = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][f.getDay()] + ' ' + f.getDate(), n = st.avisosDe(s).filter(st.decide).length;
  return html`<${Cabeza} t="Hoy" sub=${txt} der=${der}/><div class="ancho"><div>
    ${n > 0 && html`<div class="h" style="margin-top:6px"><h2>${n} por resolver</h2></div>`}<${Mazo}/></div>
    <div><div class="h" style="margin-top:44px"><h2>Próximos camiones</h2><button class="bt m" onClick=${() => ir('calendario')}><${I} n="calendario" t="20"/>Calendario</button></div><div class="sal">${Object.keys(s.camiones).slice(0, 3).map(c => { const k = camion(s, c), vivos = k.l.filter(x => x.i < 5), ts = vivos.map(x => plan(s, x)), t = ts.filter(p => p.e === 'tarde').length, j = ts.filter(p => p.e === 'justo').length;
      return html`<button key=${c} onClick=${() => ir('carga-' + c)}><span class="salt"><span><b>${CLIENTES[k.cli].n}</b><br/><small>Sale ${nomDia(k.d)}, ${k.h}</small></span><${Chip} p=${t ? 'tarde' : j ? 'justo' : 'bien'}>${t ? `${t} no ${t > 1 ? 'llegan' : 'llega'}` : j ? `${j} ${j > 1 ? 'justas' : 'justa'}` : 'Llega todo'}</${Chip}></span><span class="anis">${k.l.sort((a, b) => plan(s, a).mar - plan(s, b).mar).map(x => html`<${Anillo} key=${x.id} n=${x} t="56"/>`)}</span></button>`; })}</div>${s.yo === 'antonio' && html`<div class="h"><h2>Equipo</h2></div><button class="pedm" onClick=${() => ir('equipo')}><span class="quienp"><span class="fila3">${Object.keys(GENTE).slice(1, 4).map(k => html`<${Letra} q=${k} n=${GENTE[k].n} t="42"/>`)}</span><span><b>Qué tiene cada uno</b></span><${I} n="sig"/></span></button>`}</div></div>`;
}

/* ---------- Prioridades: una carrera hacia el camión ---------- */
export function Prioridades({ der }) {
  const s = st.estado(), [ab, setA] = useState(null), [ver, setV] = useState('notas'), [q, setQ] = useState('');
  const l = s.notas.filter(n => n.i < 5).map(n => ({ n, p: plan(s, n) })).sort((a, b) => a.p.mar - b.p.mar), r = usarViaje(l.map(x => x.n.id).join() + ab), c = e => l.filter(x => x.p.e === e).length;
  const pct = x => Math.max(12, Math.min(88, x / 6 * 100));
  return html`<${Cabeza} t="Prioridades" sub=${ver === 'notas' ? (c('tarde') ? `${c('tarde')} no llegan al camión` : 'Todo llega al camión') : 'Mejoras de esta semana'} der=${der}/>
  <div class="seg" role="tablist">${[['notas', 'Notas'], ['fab', 'Mejoras']].map(([k, t]) => html`<button role="tab" aria-selected=${ver === k} class=${ver === k ? 'on' : ''} onClick=${() => setV(k)}>${t}</button>`)}</div>
  ${ver === 'notas' ? html`<div class="etapas" aria-hidden="true">${['corte', 'coser', 'inyeccion', 'vias', 'embalaje', 'camion'].map((o, i) => html`<span><${Obj} n=${o}/>${['Corte', 'Aparado', 'Suela', 'Vías', 'Embalar', 'Camión'][i]}</span>`)}</div>
    <div class="car" ref=${r}>${l.map(({ n, p }) => { const a = pct(p.pos), b = pct(p.debe), on = ab === n.id; return html`<div class=${'cor ' + p.e} key=${n.id} data-k=${n.id}>
      <button onClick=${() => setA(on ? null : n.id)} aria-expanded=${on}><span class="cort"><span><b>${n.m}</b>${n.vip && html`<span class="prim"><${I} n="sube" t="15" g="3"/>Primera</span>`}<br/><small style="margin:0">${n.rep ? "Recorte, " : ""}${num(n.pares)} pares · ${CLIENTES[s.camiones[n.cam].cli].n}, ${nomDia(p.dias)}</small></span><${Chip} p=${p.e}>${dice(p)}</${Chip}></span>
        <span class="calle" style="display:block">${[1, 2, 3, 4, 5].map(i => html`<i style=${`left:${i / 6 * 100}%`}/>`)}<span class="hue ido" style=${`width:${a}%`}/>${p.e === 'tarde' && html`<span class="hue fal" style=${`left:${a}%;width:${Math.max(13, b - a)}%`}/><span class="meta" style=${`left:${Math.max(a + 13, b)}%`}/>`}<span class="corre" style=${`left:${a}%`}><img src=${`img/z-${n.z}.webp`} alt=""/></span></span></button>
      <div class=${'abre ' + (on ? 'si' : '')}><div><p>${p.e === 'tarde' ? `Debería ir ya por la línea roja. ` : p.e === 'justo' ? `Le sobran ${st.horas(p.mar)}. ` : `Le sobran ${st.horas(p.mar)}. `}Ahora está en ${SECC[donde(n)].n.toLowerCase()}.</p><div class="dos">${n.vip ? html`<button class="bt m" onClick=${() => st.quitaPrimero(n.id)}>Quitar de primera</button>` : html`<button class="bt p m" onClick=${() => st.primero(n.id)}><${I} n="sube" t="20" g="2.800"/>Poner primera</button>`}<button class="bt m" onClick=${() => ir('nota-' + n.id)}>Ver nota</button></div></div></div></div>`; })}</div>`
    : html`<div>${s.tareas.map(t => html`<button key=${t.id} class=${'tar e' + t.e} onClick=${() => st.tarea(t.id)} aria-label=${`${t.n}: ${['pendiente', 'en curso', 'hecha'][t.e]}`}><span class="est3">${t.e === 2 && html`<${Tic} t="26"/>`}</span><span class="filt"><b>${t.n}</b><small>${t.q} · ${['Pendiente', 'En curso', 'Hecha'][t.e]}</small></span><${Obj} n=${t.img}/></button>`)}
      <form class="preg" style="margin-top:18px" onSubmit=${e => { e.preventDefault(); if (q.trim()) { st.nuevaTarea(q.trim()); setQ(''); } }}><input id="nueva-mejora" value=${q} onInput=${e => setQ(e.target.value)} placeholder="Añadir mejora" aria-label="Añadir mejora"/><button class="red" style="width:56px;height:56px;border-radius:28px;background:var(--p);color:var(--pt)" aria-label="Añadir"><${I} n="mas"/></button></form></div>`}`;
}

/* ---------- Fábrica: el recorrido dibujado ---------- */
export function Fabrica({ der }) {
  const s = st.estado(), H = 136, n = ORDEN.length, tot = s.notas.filter(x => x.i < 5);
  const pt = i => [i % 2 ? 73 : 27, i * H + H / 2]; let d = ''; for (let i = 0; i < n; i++) { const [x, y] = pt(i); d += i ? ` C${pt(i - 1)[0]} ${y - H / 2} ${x} ${y - H / 2} ${x} ${y}` : `M${x} ${y}`; }
  const cl = d => d > 1.5 ? 'r' : d > 1 ? 'a' : '';
  return html`<${Cabeza} t="Fábrica" sub=${`${num(st.suma(tot))} pares en marcha`} der=${der}/><div class="linea"><svg viewBox=${`0 0 100 ${n * H}`} preserveAspectRatio="none" aria-hidden="true"><path d=${d} fill="none" stroke="var(--campo)" stroke-width="44" vector-effect="non-scaling-stroke"/><path class="flujo" d=${d} fill="none" stroke="var(--p)" stroke-width="5" vector-effect="non-scaling-stroke" opacity=".55"/></svg>
    ${ORDEN.map((k, i) => { const c = carga(s, k), pa = k === 'inyeccion' && s.maquinas.find(m => m.e === 'parada'), dd = k === 'aparado' ? st.suma(c.l) / SECC.aparado.cap : c.d; return html`<button class="est" key=${k} onClick=${() => ir(k === 'camion' ? 'carga' : 'seccion-' + k)}><${Obj} n=${SECC[k].img}/><span class="dat"><b>${SECC[k].n}</b><small>${k === 'camion' ? `${num(c.p)} pares listos` : `${num(c.p)} pares · ${Math.max(.1, dd).toFixed(1).replace('.', ',')} días`}</small>${k !== 'camion' && html`<span class=${'niv ' + cl(dd)}><i style=${`width:${Math.min(100, dd / 3 * 100)}%`}/></span>`}${pa && html`<span class="para"><${I} n="ojo" t="17" g="2.500"/>${pa.id} parada</span>`}</span></button>`; })}</div>`;
}
export function Seccion({ k }) {
  const s = st.estado(), c = carga(s, k), r = usarViaje(c.l.map(n => n.id).join()), ahora = c.l.filter(n => Object.values(n.t).some(x => x.e === 'marcha')), cola = c.l.filter(n => !ahora.includes(n));
  const [mq, setM] = useState(null);
  return html`<${Cabeza} t=${SECC[k].n} sub=${JEFE[k].map(p => GENTE[p].n).join(' y ')} atras="fabrica"/><${Tira} sec=${k}/>
    <div class="heroe"><div><span class="gor">${num(c.p)}</span><span>pares en ${c.l.length} ${c.l.length === 1 ? 'nota' : 'notas'}</span></div><${Obj} n=${SECC[k].img}/></div>
    ${k === 'inyeccion' && html`<div class="h"><h2>Máquinas</h2></div><${Maquinas} abre=${setM}/>${mq && html`<${HojaMaq} id=${mq} cierra=${() => setM(null)}/>`}`}
    ${k === 'aparado' ? html`<div class="h"><h2>Quién lo tiene</h2></div>${Object.keys(APARADORAS).map(q => html`<${FilaCasa} key=${q} q=${q}/>`)}${c.l.some(n => !n.ap) && html`<div class="h"><h2>Por repartir</h2></div>${c.l.filter(n => !n.ap).map(n => html`<${Fila} key=${n.id} n=${n}/>`)}`}`
      : html`${ahora.length > 0 && html`<div class="h"><h2>Ahora</h2></div>${ahora.map(n => { const v = st.avance(n); return html`<button class="fila" key=${n.id} onClick=${e => ir('nota-' + n.id, e.currentTarget)}><${Anillo} n=${n} t="84"/><span class="filt"><b>${n.m}</b><small>${num(v * n.pares)} de ${num(n.pares)} pares</small><span class="niv"><i style=${`width:${v * 100}%`}/></span></span></button>`; })}`}
        ${cola.length > 0 && html`<div class="h"><h2>Después</h2></div><div ref=${r}>${cola.map((n, i) => html`<div data-k=${n.id} key=${n.id} style="display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--ln)"><div style="flex:1"><${Fila} n=${n}/></div>${i > 0 && html`<button class="red" aria-label=${`Poner primera NF-${n.id}`} onClick=${() => st.primero(n.id)}><${I} n="sube"/></button>`}</div>`)}</div>`}`}`;
}
export const Maquinas = ({ abre }) => html`<div class="maqs">${st.estado().maquinas.map(m => html`<button key=${m.id} class=${'maq ' + m.e} onClick=${() => abre(m.id)}><span><b><i class="led"/>${m.id}</b></span><span><b style="font-size:17px">${{ marcha: 'En marcha', parada: 'Parada ' + hace(m.t), libre: 'Libre' }[m.e]}</b><br/><small>${m.e === 'marcha' ? 'NF-' + (m.nota || '') : m.e === 'parada' ? (m.mec ? 'Jorge avisado' : m.por) : 'Sin nota'}</small></span></button>`)}</div>`;
export function HojaMaq({ id, cierra }) {
  const m = st.estado().maquinas.find(x => x.id === id), va = (e, p) => { st.maquina(id, e, p); cierra(); };
  return html`<${Hoja} t=${id} cierra=${cierra}>${m.e === 'parada' ? html`<p style="margin-bottom:16px">${m.por}. Parada desde hace ${hace(m.t)}.</p><button class="bt p w g" onClick=${() => va('marcha')}><${I} n="play"/>Ya funciona</button>` : html`<p class="lab" style="margin-top:0">¿Por qué se para?</p><div class="opc">${['Avería', 'Cambio de molde', 'Falta material', 'Limpieza'].map(p => html`<button onClick=${() => va('parada', p)}>${p}</button>`)}</div>`}</${Hoja}>`;
}
export function FilaCasa({ q }) {
  const s = st.estado(), c = st.casa(s, q), l = [...c.recoger, ...c.fase], d = Math.max(0, ...l.map(n => n.ap.d)), f = c.recoger[0] ? 5 : c.fase[0]?.ap.f;
  return html`<button class="fila" onClick=${() => ir('casa-' + q)}><${Cara} q=${q} t="68"/><span class="filt"><b>${c.n}</b><small>${l.length ? `${st.suma(l)} pares · ${f === 5 ? 'terminados' : FASES[f]}` : 'Sin faena'}</small>${l.length > 0 && html`<span class="segs" style="margin:8px 0 0">${FASES.map((_, i) => html`<i class=${i < f ? 'ya' : i === f ? 'es' : ''}/>`)}</span>`}</span>${l.length > 0 && html`<span class=${'chip ' + (d > 7 ? 'tarde' : d > 4 ? 'justo' : '')}>${d} ${d === 1 ? 'día' : 'días'}</span>`}</button>`;
}

/* ---------- Nota ---------- */
export function Nota({ id }) {
  const s = st.estado(), n = nota(s, id); if (!n) return html`<${Cabeza} t="No existe" sub=${'NF-' + id} atras="hoy"/>`;
  const p = plan(s, n), k = s.camiones[n.cam], mx = Math.max(...n.s.map(x => x[1])), sec = donde(n), dir = ['antonio', 'jaime', 'cati'].includes(s.yo);
  return html`<${Cabeza} t=${n.m} sub=${`NF-${n.id} · ${num(n.pares)} pares`} atras="prioridades"/><div class="ancho"><div><div class=${'zapa ' + p.e}><img src=${`img/z-${n.z}.webp`} alt=${n.m}/><${Chip} p=${p.e}>${n.i >= 5 ? 'Lista para cargar' : p.e === 'tarde' ? 'Llega ' + dice(p) : p.e === 'justo' ? 'Llega justo' : 'Llega a tiempo'}</${Chip}></div><${Tira} n=${n}/>
    ${dir && n.i < 5 && (n.vip ? html`<button class="bt w" onClick=${() => st.quitaPrimero(n.id)}>Quitar de primera</button>` : html`<button class="bt p w" onClick=${() => st.primero(n.id)}><${I} n="sube" g="2.800"/>Poner primera en ${SECC[sec].n.toLowerCase()}</button>`)}</div>
    <div><div style="margin-top:18px">
      <button class="dato" onClick=${() => ir(sec === 'camion' ? 'carga-' + n.cam : n.ap ? 'casa-' + n.ap.q : 'seccion-' + sec)}>${n.ap && n.i === 1 ? html`<${Cara} q=${n.ap.q} t="54"/>` : html`<${Obj} n=${SECC[sec].img}/>`}<span><b>${n.ap && n.i === 1 ? APARADORAS[n.ap.q].n : SECC[sec].n}</b><small>${n.ap && n.i === 1 ? (n.ap.f >= 5 ? 'Terminado, por recoger' : `${FASES[n.ap.f]} · fase ${n.ap.f + 1} de 5`) : 'Está aquí ahora'}</small></span><${I} n="sig"/></button>
      <button class="dato" onClick=${() => ir('carga-' + n.cam)}><${Obj} n="camion"/><span><b>${CLIENTES[k.cli].n}</b><small>Sale ${nomDia(k.d)} a las ${k.h}</small></span><${I} n="sig"/></button></div>
    <div class="h"><h2>Tallas</h2></div><div class="tls">${n.s.map(([t, v], i) => html`<div style=${`--i:${i}`}>${v}<i style=${`height:${Math.max(6, v / mx * 58)}px`}/><small>${t}</small></div>`)}</div>
    ${n.log.length > 0 && html`<div class="h"><h2>Movimientos</h2></div><ul class="vida">${n.log.slice(0, 8).map(x => html`<li><${Letra} q=${Object.keys(GENTE).find(g => GENTE[g].n === x.q)} n=${x.q || '·'} t="36"/><span>${x.m}</span><small>${hace(x.t)}</small></li>`)}</ul>`}</div></div>`;
}

/* ---------- Negocio ---------- */
export function Negocio({ der }) {
  const s = st.estado(), [w, setW] = useState(7), mx = 2700, cl = Object.entries(CLIENTES).sort((a, b) => b[1].anual[1] - a[1].anual[1]), top = 260, tot = cl.reduce((a, c) => a + c[1].anual[1], 0), ant = cl.reduce((a, c) => a + c[1].anual[0], 0);
  const f = s.avisos.filter(a => a.tipo === 'falta').reduce((a, x) => a + x.c, 0);
  return html`<${Cabeza} t="Negocio" sub="Cifras de ejemplo" der=${der}/><div class="ancho"><div>
    <div class="heroe" style="min-height:140px"><div><span class="gor">${tot} k€</span><span>este año, ${tot >= ant ? '+' : ''}${((tot / ant - 1) * 100).toFixed(0)} % sobre el anterior</span></div></div>
    <div class="h"><h2>Pares por semana</h2></div><div class="graf">${SEMANAS.map((v, i) => html`<button style=${`--i:${i};height:${v / mx * 100}%`} class=${w === i ? 'on' : ''} data-v=${num(v)} aria-label=${`${i === 7 ? 'Esta semana' : `Hace ${7 - i} semanas`}: ${num(v)} pares`} onClick=${() => setW(i)}/>`)}<hr style=${`bottom:${OBJ / mx * 100}%`}/></div><p style="display:flex;justify-content:space-between;color:var(--t2);font-size:15px;margin-top:8px"><span>${w === 7 ? 'Esta semana, sin cerrar' : w === 6 ? 'Semana pasada' : `Hace ${7 - w} semanas`}</span><span>Objetivo ${num(OBJ)}</span></p></div>
    <div><div class="h"><h2>Ritmo por sección</h2><small>pares al día</small></div><div class="bars">${Object.entries(RITMO).map(([k, [v, o]]) => html`<div><p><span>${SECC[k].n}</span><span>${v} de ${o}</span></p><div class=${'niv ' + (v / o < .8 ? 'r' : v / o < .9 ? 'a' : '')} style="height:16px;border-radius:8px"><i style=${`width:${v / o * 100}%;border-radius:8px`}/></div></div>`)}</div>
    <div class="h"><h2>Clientes</h2><small>miles de €, marca: año anterior</small></div><div class="bars">${cl.map(([k, c]) => html`<button style="display:block;width:100%;padding:9px 0" onClick=${() => ir('cliente-' + k)}><p><span>${c.n}</span><span>${c.anual[1]}</span></p><div class="pi"><i style=${`width:${c.anual[1] / top * 100}%`}/><u style=${`left:${c.anual[0] / top * 100}%`}/></div></button>`)}</div>
    <div class="h"><h2>Pares repetidos</h2></div><div class="dato"><${Obj} n="corte"/><span><b>${f} pares esta semana</b><small>${f * 9} € si rehacer un par cuesta 9 €</small></span></div></div></div>`;
}

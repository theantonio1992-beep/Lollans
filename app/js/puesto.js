import { html, useState, useEffect, I, Obj, Chip, Cabeza, Hoja, Fila, Tic, crono, usarReloj, num, SECC } from './ui.js';
import { GENTE, TAREA, CLIENTES, nomDia } from './datos.js';
import * as st from './store.js';
import { Maquinas, HojaMaq } from './direccion.js';
/* Un puesto, un trabajo, un botón */
export function Puesto({ der }) {
  const s = st.estado(), t = GENTE[s.yo].tarea, l = st.cola(s, t), act = l.find(n => n.t[t]?.e === 'marcha') || l[0], [hoja, setH] = useState(null), [fin, setF] = useState(null), x = act?.t[t], va = x?.e === 'marcha';
  usarReloj(va); useEffect(() => { if (fin) { const k = setTimeout(() => setF(null), 2300); return () => clearTimeout(k); } }, [fin]);
  const cab = html`<${Cabeza} t=${TAREA[t].n} sub=${l.length === 1 ? '1 nota' : `${l.length} notas`} der=${der}/>`;
  if (fin) return html`${cab}<div class="hecho" role="status"><span class="bola"><${Tic} t="76"/></span><h2>${fin.pares} pares hechos</h2><div class="pista2"><img class="zz" src=${`img/z-${fin.z}.webp`} alt=""/></div><p style="font-size:20px;font-weight:700">${fin.a}</p></div>`;
  if (!act) return html`${cab}<div class="nada"><i><${Tic} t="30"/></i>Sin notas en cola</div>`;
  const p = st.plan(s, act), h = st.hechos(act, t), todo = h >= act.pares, resto = l.filter(n => n !== act), k = s.camiones[act.cam];
  const acaba = () => { const o = { z: act.z, pares: num(act.pares), a: '' }; st.terminar(act.id, t); const n = st.nota(st.estado(), act.id); o.a = SECC[st.donde(n)].s === t || n.i === act.i ? (t === 'tejido' ? 'Falta cortar la planta' : 'Falta cortar el tejido') : 'Pasa a ' + SECC[st.donde(n)].n.toLowerCase(); setF(o); scrollTo(0, 0); };
  return html`<div class="pto">${cab}
    ${!va ? html`<div class="gran"><img class="zap" key=${act.id} src=${`img/z-${act.z}.webp`} alt=${act.m}/><${Chip} p=${p.e}>${p.e === 'tarde' ? 'Corre prisa' : p.e === 'justo' ? 'Va justa' : 'A tiempo'}</${Chip}></div>
      <div class="tit"><div><h2>${act.m}</h2><small>NF-${act.id}</small></div><span class="gor">${num(act.pares)}</span></div>
      <div class="lleva"><div><small>Tallas</small>${act.s[0][0]}${act.s.length > 1 ? ` a ${act.s.at(-1)[0]}` : ''}</div><div><small>Hecho</small>${num(h)}</div><div><small>Camión</small>${nomDia(k.d)}</div></div>
      ${t === 'inyeccion' && html`<div class="h" style="margin-top:18px"><h2>Máquinas</h2></div><${Maquinas} abre=${id => setH({ maq: id })}/>`}
      ${resto.length > 0 && html`<div class="h"><h2>Después</h2></div>${resto.slice(0, 5).map(n => html`<${Fila} n=${n} key=${n.id}/>`)}`}
      <div class="accion"><button class="bt p g w" onClick=${() => { st.empezar(act.id, t); scrollTo(0, 0); }}><${I} n="play" t="26"/>${x ? 'Seguir' : 'Empezar'}</button></div>`
    : html`<div style="display:flex;gap:14px;align-items:center"><img src=${`img/z-${act.z}.webp`} alt="" style="width:118px;height:80px;object-fit:contain"/><div style="flex:1"><b style="font-size:20px">${act.m}</b><br/><small>NF-${act.id} · ${CLIENTES[k.cli].n}</small></div></div>
      <div class="tit" style="margin-top:8px"><span style="white-space:nowrap"><span class="gor" style="font-size:58px">${num(h)}</span><span style="font-weight:600;color:var(--t2)"> de ${num(act.pares)}</span></span><b style="font-size:22px;font-variant-numeric:tabular-nums" role="timer">${crono(st.msDe(x))}</b></div><div class="barra"><i style=${`width:${h / act.pares * 100}%`}/></div>
      <div class="pts">${act.s.map(([ta, m]) => { const v = x.h[ta] || 0, ok = v >= m; return html`<div class=${'tal ' + (ok ? 'ok' : '')} key=${ta}><span class="lle" style=${`scale:${v / m} 1`}/><button class="big" onClick=${() => st.cuenta(act.id, t, ta, ok ? 0 : m)} aria-label=${`Talla ${ta}: ${v} de ${m}. ${ok ? 'Vaciar' : 'Marcar completa'}`}><b>${ta}</b>${ok ? html`<${Tic} t="30"/>` : html`<span>${v}/${m}</span>`}</button><div class="aj"><button class="tec" aria-label=${`Quitar uno a la ${ta}`} onClick=${() => st.cuenta(act.id, t, ta, v - 1)}><${I} n="menos" t="20" g="3"/></button><button class="tec" aria-label=${`Sumar uno a la ${ta}`} onClick=${() => st.cuenta(act.id, t, ta, v + 1)}><${I} n="mas" t="20" g="3"/></button><button class="tec" aria-label=${`Sumar diez a la ${ta}`} onClick=${() => st.cuenta(act.id, t, ta, v + 10)}>+10</button></div></div>`; })}</div>
      <div class="accion"><div class="dos" style="margin-bottom:10px"><button class="bt m" onClick=${() => st.pausar(act.id, t)}><${I} n="pausa" t="20" g="3"/>Pausa</button><button class="bt m" onClick=${() => setH({ falta: 1 })}><${I} n="ojo" t="20" g="2.500"/>Falta</button></div><button class="bt p g w" disabled=${!todo} onClick=${acaba}>${todo ? html`<${I} n="ok" t="26" g="3"/>Terminar` : `Quedan ${num(act.pares - h)}`}</button></div>`}
    ${hoja?.falta && html`<${Falta} n=${act} cierra=${() => setH(null)}/>`}${hoja?.maq && html`<${HojaMaq} id=${hoja.maq} cierra=${() => setH(null)}/>`}</div>`;
}
export function Falta({ n, cierra }) {
  const [t, setT] = useState(n.s.length === 1 ? n.s[0][0] : null), [c, setC] = useState(1), [q, setQ] = useState(null);
  return html`<${Hoja} t=${'Falta en NF-' + n.id} cierra=${cierra}><p class="lab" style="margin-top:0">Talla</p><div class="opc t">${n.s.map(([x]) => html`<button class=${t === x ? 'on' : ''} aria-pressed=${t === x} onClick=${() => setT(x)}>${x}</button>`)}</div>
    <p class="lab">Qué pasa</p><div class="opc">${['Falta material', 'Pieza mal cortada', 'Costura abierta', 'Mancha'].map(x => html`<button class=${q === x ? 'on' : ''} aria-pressed=${q === x} onClick=${() => setQ(x)}>${x}</button>`)}</div>
    <div class="cta"><b style="width:auto;font-size:18px">Pares</b><span class="esp"/><button class="red" aria-label="Menos" onClick=${() => setC(Math.max(1, c - 1))}><${I} n="menos"/></button><span class="val">${c}</span><button class="red" aria-label="Más" onClick=${() => setC(c + 1)}><${I} n="mas"/></button></div>
    <button class="bt p g w" style="margin-top:10px" disabled=${!t || !q} onClick=${() => { st.falta(n.id, t, c, q); cierra(); }}>${!t ? 'Elige talla' : !q ? 'Elige qué pasa' : 'Avisar'}</button></${Hoja}>`;
}

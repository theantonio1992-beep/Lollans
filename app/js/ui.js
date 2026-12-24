import { html, useState, useEffect, useLayoutEffect, useRef } from './preact.js';
import { SECC, pasos, plan, estado, nota, dice } from './store.js';
export * from './preact.js';
/* ---------- navegación: la dirección siempre dice dónde estás ---------- */
export const ruta = () => (location.hash.slice(1) || '').split('-');
const HONDO = { hoy: 0, prioridades: 0, ruta: 0, fabrica: 0, negocio: 0, pedidos: 0, marcha: 0, clientes: 0, pedido: 1, equipo: 1, persona: 2, estudio: 0, carga: 0, calendario: 0, puesto: 0, material: 0, seccion: 1, cliente: 1, casa: 1, parada: 1, nota: 2 };
let saltos = 0; // solo se vuelve atrás por pantallas de la app
export function ir(h, el) {
  if (location.hash === '#' + h) return; saltos++;
  const cambia = () => { location.hash = h; return new Promise(r => setTimeout(r, 30)); };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return void cambia();
  const a = HONDO[ruta()[0]] ?? 0, b = HONDO[h.split('-')[0]] ?? 0;
  document.documentElement.dataset.va = b > a ? 'dentro' : b < a ? 'fuera' : 'igual';
  const z = el?.closest?.('[data-z]') || el?.querySelector?.('[data-z]'); if (z && b === 2) z.style.viewTransitionName = 'zapa';
  document.startViewTransition(cambia);
}
/* ---------- iconos ---------- */
const P = {
  hoy: 'M4 11.500 12 4l8 7.500V20h-5.500v-5h-5v5H4z', prioridades: 'M4 18h5M4 12h9M4 6h13M17 21V11m0 0-3.500 3.500M17 11l3.500 3.500', fabrica: 'M3 20V9l6 4V9l6 4V4h6v16zM8 20v-3m5 3v-3m4 3v-3', negocio: 'M5 20v-7M12 20V4M19 20v-10',
  ruta: 'M6 19a2.500 2.500 0 1 0 0-.01M18 8a2.500 2.500 0 1 0 0-.01M8.500 18.500H15a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h6.500', marcha: 'M6 3h9l4 4v14H6zM9.500 11h6M9.500 15h6', pedidos: 'M6 3h9l4 4v14H6zM9.500 11h6M9.500 15h6', clientes: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-3.500 2.700-6 6-6s6 2.500 6 6M16 4.500a3.500 3.500 0 0 1 0 6.200M18 14.500c1.900.9 3 2.900 3 5.500',
  calendario: 'M4 6h16v14H4zM4 10.500h16M8.500 3.500V8M15.500 3.500V8M8.500 15h.01M12 15h.01M15.500 15h.01', estudio: 'M4 20l1-4L16 5l3 3L8 19zM13.500 7.500l3 3', carga: 'M2 6h12v11H2zM14 10h4.500L22 13.500V17h-8M6 19.500a2 2 0 1 0 0-.01M18 19.500a2 2 0 1 0 0-.01', puesto: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM10 8.500l6 3.500-6 3.500z', material: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9',
  micro: 'M12 3.500a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3', lupa: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500 20 20', campana: 'M6 16V11a6 6 0 1 1 12 0v5l1.500 2h-15zM10 20.500h4', atras: 'M15 5l-7 7 7 7', sig: 'M9 5l7 7-7 7', sube: 'M12 20V5M5.500 11.500 12 5l6.500 6.500', ok: 'M5 12.500l4.500 4.500L19 7.500', x: 'M6 6l12 12M18 6 6 18',
  mas: 'M12 5v14M5 12h14', menos: 'M5 12h14', pausa: 'M8 5v14M16 5v14', play: 'M8 5l11 7-11 7z', ojo: 'M12 8v5M12 16.500v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', sol: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z', luna: 'M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z', des: 'M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H9', envia: 'M4 12h15M13 6l6 6-6 6', reloj: 'M12 7v5l3.500 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', casa: 'M4 11.500 12 4l8 7.500V20H4z'
};
export const I = ({ n, t = 24, g = 2 }) => html`<svg class="ico" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=${g} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${P[n]} /></svg>`;
export const Tic = ({ t = 24 }) => html`<svg class="ico tic" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="100" d=${P.ok} /></svg>`;
export const Obj = ({ n, w, c = '' }) => html`<img class=${'obj ' + c} src=${'img/' + n + '.webp'} alt="" width=${w} loading="lazy" />`;
/* ---------- la pieza de toda la app: zapatilla + anillo de seis tramos ---------- */
export function Anillo({ n, t = 76, sin }) {
  const s = estado(), p = plan(s, n), R = 46, C = 2 * Math.PI * R, tr = C / 6, hueco = 5.500;
  return html`<span class=${'ani ' + p.e} data-z style=${`width:${t}px;height:${t}px`} role="img" aria-label=${`${n.m}, ${dice(p)}`}>
    ${!sin && html`<svg viewBox="0 0 100 100" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => { const f = i < n.i ? 1 : i === n.i ? Math.max(.12, n.i === 5 ? 1 : p.pos - n.i) : 0, L = tr - hueco; return html`<g key=${i} transform=${`rotate(${-90 + i * 60 + 3.500} 50 50)`}><circle cx="50" cy="50" r=${R} class="pista" stroke-dasharray=${`${L} ${C}`} />${f > 0 && html`<circle cx="50" cy="50" r=${R} class="va" stroke-dasharray=${`${L * f} ${C}`} />`}</g>`; })}</svg>`}
    <img src=${'img/z-' + n.z + '.webp'} alt="" /></span>`;
}
export const Cara = ({ q, t = 52, c = '' }) => html`<img class=${'cara ' + c} src=${'img/' + q + '.webp'} alt="" width=${t} height=${t} />`;
const TONO = { antonio: '#17766E', jaime: '#B4531A', cati: '#8A3F6B', jonathan: '#3C5A99', marina: '#0F6E8C', ruben: '#7A5A12', juancarlos: '#4E6B1F', coronel: '#A03A32', alhama: '#5B4B9A', jordi: '#2F6B4A', manolo: '#6B4A35' };
export const Letra = ({ q, n, t = 40, col }) => html`<span class="letra" style=${`width:${t}px;height:${t}px;font-size:${t * .4}px;background:${col || TONO[q]}`} aria-hidden="true">${n.split(' ').map(x => x[0]).join('').slice(0, 2)}</span>`;
/* ---------- piezas ---------- */
export const Chip = ({ p, children }) => html`<span class=${'chip ' + p}>${p === 'tarde' ? html`<${I} n="reloj" t="15" g="2.500" />` : p === 'bien' ? html`<${I} n="ok" t="15" g="3" />` : p === 'justo' ? html`<${I} n="ojo" t="15" g="2.500" />` : null}<span>${children}</span></span>`;
export function Cabeza({ t, sub, atras, der, img }) {
  return html`<header class="cab">${atras && html`<button class="red" onClick=${() => { if (saltos > 0) { saltos--; history.back(); } else ir(atras); }} aria-label="Volver"><${I} n="atras" /></button>`}${img && html`<${Obj} n=${img} c="cabimg" />`}<div class="cabt"><h1>${t}</h1>${sub && html`<p>${sub}</p>`}</div><div class="cabd">${der}</div></header>`;
}
export function Hoja({ cierra, children, t }) {
  const r = useRef(), y = useRef(null), de = useRef();
  useEffect(() => { de.current = document.activeElement; r.current.focus(); const k = e => e.key === 'Escape' && cierra(); addEventListener('keydown', k); return () => { removeEventListener('keydown', k); de.current?.focus?.(); }; }, []);
  const mueve = e => { if (y.current === null) return; const d = Math.max(0, e.clientY - y.current); r.current.style.translate = `0 ${d}px`; r.current.style.transition = 'none'; };
  const suelta = e => { if (y.current === null) return; const d = e.clientY - y.current; y.current = null; r.current.style.transition = ''; if (d > 90) cierra(); else r.current.style.translate = ''; };
  return html`<div class="velo" onClick=${e => e.target === e.currentTarget && cierra()}><section class="hoja" ref=${r} tabindex="-1" role="dialog" aria-modal="true" aria-label=${t}>
    <div class="asa" onPointerDown=${e => { y.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove=${mueve} onPointerUp=${suelta} onPointerCancel=${suelta}><i></i></div>
    ${t && html`<div class="hojat"><h2>${t}</h2><button class="red" onClick=${cierra} aria-label="Cerrar"><${I} n="x" t="20" /></button></div>`}${children}</section></div>`;
}
/* Las filas viajan a su nuevo sitio en vez de saltar */
export function usarViaje(dep) {
  const r = useRef(), antes = useRef(new Map());
  useLayoutEffect(() => {
    const m = new Map(); if (!r.current) return;
    r.current.querySelectorAll('[data-k]').forEach(e => { const b = e.offsetTop, k = e.dataset.k, a = antes.current.get(k); m.set(k, b); if (a !== undefined && a !== b && !matchMedia('(prefers-reduced-motion: reduce)').matches) e.animate([{ translate: `0 ${a - b}px` }, { translate: '0 0' }], { duration: 460, easing: 'cubic-bezier(.2,.85,.25,1)' }); });
    antes.current = m;
  }, [dep]);
  return r;
}
export function usarReloj(on) { const [, f] = useState(0); useEffect(() => { if (!on) return; const t = setInterval(() => f(x => x + 1), 1000); return () => clearInterval(t); }, [on]); }
export const crono = ms => { const s = Math.floor(ms / 1000), p = x => String(x).padStart(2, '0'); return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
export const hace = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'ahora' : m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' d'; };
export const num = x => Math.round(x).toLocaleString('es-ES', { useGrouping: 'always' });
/* Fila de nota, igual en todas las pantallas */
export const Fila = ({ n, der, sub, on }) => { const s = estado(), p = plan(s, n); return html`<button class="fila" data-k=${n.id} onClick=${e => on ? on(e) : ir('nota-' + n.id, e.currentTarget)}><${Anillo} n=${n} t="64" /><span class="filt"><b>${n.m}</b><small>${sub ?? `NF-${n.id} · ${num(n.pares)} pares`}</small></span>${der ?? html`<${Chip} p=${p.e}>${dice(p)}</${Chip}>`}</button>`; };
/* Tira de situación: en qué paso del recorrido estás */
export const Tira = ({ n, sec }) => { const ps = n ? pasos(n) : Object.keys(SECC), k = n ? n.i : ps.indexOf(sec); return html`<ol class=${'tira ' + (n ? '' : 'mudo')} aria-label="Recorrido">${ps.map((x, i) => html`<li key=${x} class=${i < k && n ? 'ya' : i === k ? 'es' : ''} aria-current=${i === k ? 'step' : null}>${n ? html`<${Obj} n=${SECC[x].img} /><span>${SECC[x].n}</span>` : html`<button aria-label=${SECC[x].n} onClick=${() => ir(x === 'camion' ? 'carga' : 'seccion-' + x)}><${Obj} n=${SECC[x].img} /><span>${SECC[x].n}</span></button>`}</li>`)}</ol>`; };
export { SECC, nota };

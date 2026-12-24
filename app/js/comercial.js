// Comercial: los pedidos en marcha con su fecha de servicio, lo que no llega y las incidencias. Y los clientes.
import { html, useRef, I, Obj, Letra, Chip, Cabeza, Fila, ir, num, hace } from './ui.js';
import { CLIENTES, GENTE, nomDia } from './datos.js';
import * as st from './store.js';
import { Camion } from './direccion.js';
import { Agenda } from './calendario.js';
import { Zapa } from './oficina.js';

export const Marca = ({ k, t = 50 }) => { const l = st.estado().logos?.[k]; return l ? html`<img class="logo" src=${l} alt="" width=${t} height=${t}/>` : html`<${Letra} n=${CLIENTES[k].n} t=${t} col=${CLIENTES[k].color}/>`; };
/* El logotipo se reduce en el móvil antes de guardarlo, para que no pese. */
async function reduce(f) {
  const im = await createImageBitmap(f), L = 160, c = document.createElement('canvas'), k = Math.min(L * .9 / im.width, L * .9 / im.height), w = im.width * k, h = im.height * k; c.width = c.height = L;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, L, L); x.drawImage(im, (L - w) / 2, (L - h) / 2, w, h); return c.toDataURL('image/webp', .85);
}
function PonLogo({ k }) {
  const r = useRef(), hay = !!st.estado().logos?.[k];
  const pon = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { st.ponLogo(k, await reduce(f)); } catch { st.avisa('Esa imagen no se puede leer. Prueba con PNG o JPG'); } };
  return html`<button class="ponl" aria-label=${hay ? 'Cambiar logotipo' : 'Poner logotipo'} onClick=${() => r.current.click()}><${Marca} k=${k} t="58"/><i><${I} n=${hay ? 'estudio' : 'mas'} t="15" g="2.800"/></i></button><input ref=${r} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange=${pon}/>`;
}
const Vista = ({ v }) => html`<div class="seg" role="tablist">${[['marcha', 'Pedidos'], ['clientes', 'Clientes']].map(([h, t]) => html`<button role="tab" aria-selected=${v === h} class=${v === h ? 'on' : ''} onClick=${() => ir(h)}>${t}</button>`)}</div>`;
const cuantos = (n, u, m) => `${num(n)} ${n === 1 ? u : m || u + 's'}`;
const estado = p => p.e === 'tarde' ? html`<${Chip} p="tarde">${st.horas(p.mar)} tarde</${Chip}>` : p.e === 'justo' ? html`<${Chip} p="justo">Justo</${Chip}>` : html`<${Chip} p="bien">${p.listo ? 'Terminado' : 'Llega'}</${Chip}>`;
const Modelos = ({ l }) => html`<span class="modl">${l.map(m => html`<span key=${m.m}><img src=${`img/z-${m.z}.webp`} alt=""/><span>${m.m}</span><b>${num(m.pares)}</b></span>`)}</span>`;

export function TarjetaPedido({ p, sin }) {
  return html`<button class=${'pedm ' + p.e} onClick=${() => ir('pedido-' + p.id)}><span class="salt"><span class="quienp">${!sin && html`<${Marca} k=${p.cli} t="48"/>`}<span><b>${sin ? 'Pedido ' + p.num : CLIENTES[p.cli].n}</b><small>${[!sin && 'Nº ' + p.num, cuantos(p.pares, 'par', 'pares')].filter(Boolean).join(' · ')}</small></span></span>${estado(p)}</span>
    <${Modelos} l=${p.modelos}/><span class="niv"><i style=${`width:${p.av * 100}%`}/></span><span class="piep"><span><${I} n="calendario" t="18"/>Sale ${nomDia(p.d)}, ${p.h}</span>${p.inc.length > 0 && html`<span class="incn"><${I} n="ojo" t="18" g="2.400"/>${cuantos(p.inc.length, 'incidencia')}</span>`}</span></button>`;
}
const Espera = ({ x }) => { const f = Object.entries(x.mat).filter(m => m[1] !== 1).map(m => m[0]); return html`<div class="pedm"><span class="salt"><span class="quienp"><${Marca} k=${x.cli} t="48"/><span><b>${CLIENTES[x.cli].n}</b><small>Nº ${x.id} · ${num(x.pares)} pares</small></span></span><${Chip} p=${f.length ? 'justo' : ''}>${f.length ? 'Falta ' + (f.length > 1 ? 'material' : f[0]) : 'Por lanzar'}</${Chip}></span><${Modelos} l=${[x]}/><span class="piep"><span><${I} n="calendario" t="18"/>Sale ${nomDia(st.estado().camiones[x.cam].d)}</span></span></div>`; };

export function Marcha({ der }) {
  const s = st.estado(), l = st.enMarcha(s), t = l.filter(p => p.e === 'tarde').length;
  return html`<${Cabeza} t="Pedidos" sub=${t ? `${t} de ${l.length} no ${t > 1 ? 'llegan' : 'llega'} a su fecha` : 'Todos llegan a su fecha'} der=${der}/><${Vista} v="marcha"/><div class="pedl">${l.map(p => html`<${TarjetaPedido} key=${p.id} p=${p}/>`)}</div>
    ${s.pedidos.length > 0 && html`<div class="h"><h2>Sin empezar</h2></div><div class="pedl">${s.pedidos.map(x => html`<${Espera} key=${x.id} x=${x}/>`)}</div>`}`;
}
export function Pedido({ id }) {
  const s = st.estado(), p = st.enMarcha(s).find(x => x.id === id); if (!p) return html`<${Cabeza} t="No existe" sub=${'Pedido ' + id} atras="marcha"/>`;
  return html`<${Cabeza} t=${CLIENTES[p.cli].n} sub=${'Pedido ' + p.num} atras="marcha" der=${html`<button aria-label="Ver el cliente" onClick=${() => ir('cliente-' + p.cli)}><${Marca} k=${p.cli} t="54"/></button>`}/><div class="ancho"><div>
    <div class="lleva" style="grid-template-columns:1fr 1fr 1fr"><div><small>Pares</small>${num(p.pares)}</div><div><small>Terminados</small>${num(p.hechos)}</div><div><small>Sale</small>${nomDia(p.d)}</div></div>
    <button class="dato" onClick=${() => ir('carga-' + p.cam)}><${Obj} n="camion"/><span><b>${p.e === 'tarde' ? `Va ${st.horas(p.mar)} tarde` : p.e === 'justo' ? 'Llega justo' : 'Llega a su fecha'}</b><small>Sale ${nomDia(p.d)} a las ${p.h}</small></span><${I} n="sig"/></button>
    ${p.inc.length > 0 && html`<div class="h"><h2>Incidencias</h2></div>${p.inc.map(x => html`<button class="dato" key=${x.k} onClick=${() => ir('nota-' + x.nota)}><span class="sello feria" style="width:46px;height:46px"><${I} n="ojo"/></span><span><b>${x.t}</b><small>${x.d}${x.h ? ' · ' + hace(x.h) : ''}</small></span><${I} n="sig"/></button>`)}`}</div>
    <div><div class="h"><h2>${cuantos(p.modelos.length, 'modelo')}</h2></div>${p.l.map(n => html`<${Fila} key=${n.id} n=${n} sub=${`${num(n.pares)} pares · ${n.i >= 5 ? 'Terminado' : st.SECC[st.donde(n)].n}`}/>`)}</div></div>`;
}
export function Clientes({ der }) {
  const s = st.estado(), t = st.enMarcha(s);
  return html`<${Cabeza} t="Clientes" der=${der}/><${Vista} v="clientes"/><div class="sal">${Object.entries(CLIENTES).map(([k, c]) => { const l = t.filter(p => p.cli === k), tar = l.filter(p => p.e === 'tarde').length;
    return html`<button key=${k} onClick=${() => ir('cliente-' + k)}><span class="salt" style="margin:0"><span class="quienp"><${Marca} k=${k}/><span><b>${c.n}</b><small>${l.length ? `${cuantos(l.length, 'pedido')} · ${num(l.reduce((a, p) => a + p.pares, 0))} pares` : 'Sin pedidos en marcha'}</small></span></span>${l.length > 0 && html`<${Chip} p=${tar ? 'tarde' : 'bien'}>${tar ? `${tar} tarde` : 'En plazo'}</${Chip}>`}</span></button>`; })}</div>`;
}
export function Cliente({ k }) {
  const s = st.estado(), c = CLIENTES[k], l = st.enMarcha(s).filter(p => p.cli === k), id = Object.keys(s.camiones).find(x => s.camiones[x].cli === k), dif = Math.round((c.anual[1] / c.anual[0] - 1) * 100), d = s.disenos.filter(x => x.cli === k), esp = s.pedidos.filter(x => x.cli === k);
  return html`<${Cabeza} t=${c.n} sub=${c.pais} atras="clientes" der=${html`<${PonLogo} k=${k}/>`}/><div class="ancho"><div>
    <div class="h"><h2>Pedidos en marcha</h2></div><div class="pedl">${l.map(p => html`<${TarjetaPedido} key=${p.id} p=${p} sin/>`)}</div>${!l.length && html`<p class="vacio">Ninguno</p>`}
    ${esp.length > 0 && html`<div class="h"><h2>Sin empezar</h2></div><div class="pedl">${esp.map(x => html`<${Espera} key=${x.id} x=${x}/>`)}</div>`}</div>
    <div><${Agenda} cli=${k}/><div class="h"><h2>Próximo camión</h2><small>${nomDia(s.camiones[id].d)}, ${s.camiones[id].h}</small></div><button style="display:block;width:100%" aria-label="Ver la carga" onClick=${() => ir('carga-' + id)}><${Camion} k=${st.camion(s, id)}/></button>
    <div class="lleva" style="grid-template-columns:1fr 1fr"><div><small>Este año</small>${c.anual[1]} k€</div><div><small>Sobre el anterior</small>${dif > 0 ? '+' : ''}${dif} %</div></div>
    ${d.length > 0 && html`<div class="h"><h2>Muestras</h2></div>${d.map(x => html`<div class="mesa" style="height:180px"><${Zapa} d=${x}/></div>`)}`}</div></div>`;
}

// Equipo: qué tiene cada persona en su app. Las pantallas salen de GENTE, así el mapa no puede decir otra cosa.
import { html, useState, useEffect, I, Letra, Chip, Cabeza, ir, num } from './ui.js';
import { GENTE, JEFE, SECC } from './datos.js';
import * as st from './store.js';
import * as nube from './nube.js';
import { ordenes } from './asistente.js';
import { proximas } from './calendario.js';
const n1 = (n, u, m = u + 's') => `${num(n)} ${n === 1 ? u : m}`;
/* pantalla: nombre, qué ve, qué puede hacer, cómo está ahora */
const PANT = {
  hoy: ['Hoy', 'Lo que hay que resolver, próximos camiones y calendario', () => 'Resolver avisos y apuntar citas', (s, p) => n1(st.avisosDe(s, p).filter(st.decide).length, 'aviso') + ' por resolver'],
  prioridades: ['Prioridades', 'Todas las notas y cuáles no llegan a su camión', () => 'Poner una nota primera y apuntar mejoras', s => n1(s.notas.filter(n => n.i < 5 && st.plan(s, n).e === 'tarde').length, 'nota') + ' tarde'],
  fabrica: ['Fábrica', 'Cada sección, sus notas, las máquinas y las aparadoras', () => 'Parar y arrancar máquinas, adelantar notas', s => n1(st.suma(s.notas.filter(n => n.i < 5)), 'par', 'pares') + ' en marcha'],
  negocio: ['Negocio', 'Facturación, pares por semana y ritmo por sección', () => '', () => ''],
  ruta: ['Ruta', 'Casas de las aparadoras, qué tienen y en qué fase', () => 'Recoger, dejar faena y revisar pares', s => n1(s.ruta.orden.length, 'parada')],
  pedidos: ['Pedidos por lanzar', 'Pedidos nuevos y qué material les falta', () => 'Reclamar material y lanzar a corte', s => n1(s.pedidos.length, 'pedido') + ' por lanzar'],
  marcha: ['Pedidos y clientes', 'Pedidos en marcha con pares, modelos, fecha e incidencias. Ficha de cada cliente', () => 'Poner logotipos y apuntar citas con el cliente', s => { const l = st.enMarcha(s); return `${n1(l.length, 'pedido')}, ${l.filter(p => p.e === 'tarde').length} tarde`; }],
  calendario: ['Calendario', 'Salidas de camión, visitas, ferias y muestras', () => 'Añadir, cambiar y borrar citas', s => n1(proximas(s).length, 'cita') + ' por delante'],
  estudio: ['Estudio', 'El modelo dibujado mientras se cambia', () => 'Diseñar con tejido, suela, forro y ribete, y guardarlo para un cliente', s => n1(s.disenos.length, 'diseño') + ' guardados'.slice(0, s.disenos.length === 1 ? -1 : undefined)],
  carga: ['Carga', 'Qué lleva cada camión, qué falta y su calendario', p => ['manolo', 'marina', 'jaime', 'antonio'].includes(p) ? 'Apuntar los bultos cargados' : '', s => { const k = st.camion(s, 'c1'); return n1(k.tot - k.car, 'bulto') + ' por cargar'; }],
  puesto: ['Su trabajo', 'Las notas de su sección, en orden', () => 'Empezar, contar por tallas, terminar y avisar de faltas', (s, p) => { const l = st.cola(s, GENTE[p].tarea); return `${n1(l.length, 'nota')}, ${n1(st.suma(l), 'par', 'pares')}`; }],
  material: ['Material', 'Etiquetas, cajas, perchas y bolsas que quedan', () => 'Sumar, quitar y pedir', s => n1(s.material.filter(m => m.q < m.min).length, 'material', 'materiales') + ' por debajo del mínimo']
};
const AVISA = { camion: ['Falta carga en un camión', ['antonio', 'jaime', 'manolo']], recoger: ['Una aparadora ha terminado', ['antonio', 'jaime']], parada: ['Se para una máquina', ['antonio', 'jaime', 'coronel']], falta: ['Faltan pares', ['antonio', 'jaime', 'cati']], material: ['Queda poco material', ['antonio', 'cati', 'marina']] };
const avisos = p => [...Object.values(AVISA).filter(a => a[1].includes(p)).map(a => a[0]), ...Object.keys(JEFE).filter(k => JEFE[k].includes(p)).map(k => `Llega una nota a ${SECC[k].n.toLowerCase()}`)];
// Pedido por dirección y todavía sin hacer
const FALTA = { jonathan: ['Historial de pedidos de cada cliente', 'Correo de los clientes', 'Estado de cada muestra', 'Inventario de suelas y cortes en el estudio'] };
const usarAcceso = () => { const [l, setL] = useState(null); useEffect(() => { if (nube.conectada) nube.equipo().then(r => setL(Object.fromEntries(r.map(x => [x.persona, x.activa]))), () => setL('mal')); }, []); return l; };

export function Equipo({ der }) {
  const s = st.estado(), [v, setV] = useState('personas'), acc = usarAcceso();
  return html`<${Cabeza} t="Equipo" sub=${`${Object.keys(GENTE).length} personas, ${Object.keys(PANT).length} pantallas`} atras="hoy" der=${der}/>
    <div class="seg" role="tablist">${[['personas', 'Personas'], ['pantallas', 'Pantallas']].map(([k, t]) => html`<button role="tab" aria-selected=${v === k} class=${v === k ? 'on' : ''} onClick=${() => setV(k)}>${t}</button>`)}</div>
    ${v === 'personas' ? html`<div class="pedl">${Object.entries(GENTE).map(([k, g]) => html`<button class="pedm" key=${k} onClick=${() => ir('persona-' + k)}><span class="salt"><span class="quienp"><${Letra} q=${k} n=${g.n} t="48"/><span><b>${g.n}</b><small>${g.p}</small></span></span>${acc && acc !== 'mal' ? html`<${Chip} p=${acc[k] ? 'bien' : ''}>${acc[k] ? 'Ya entra' : 'Sin entrar'}</${Chip}>` : html`<${I} n="sig"/>`}</span><span class="tiene">${g.tabs.map(t => html`<span><${I} n=${t} t="19"/>${PANT[t][0]}</span>`)}</span></button>`)}</div>`
      : html`<div>${Object.entries(PANT).map(([k, [t, ve]]) => html`<div class="pant" key=${k}><span class="sello visita" style="width:46px;height:46px"><${I} n=${k}/></span><div><b>${t}</b><small>${ve}</small><div class="quienes">${Object.keys(GENTE).filter(p => GENTE[p].tabs.includes(k)).map(p => html`<button onClick=${() => ir('persona-' + p)}><${Letra} q=${p} n=${GENTE[p].n} t="28"/>${GENTE[p].n}</button>`)}</div></div></div>`)}</div>`}`;
}
export function Persona({ k, der }) {
  const s = st.estado(), g = GENTE[k], acc = usarAcceso(), [c, setC] = useState(null), [mal, setMal] = useState(false), av = avisos(k); if (!g) return html`<${Cabeza} t="No existe" atras="equipo"/>`;
  const saca = async () => { setMal(false); try { setC(await nube.codigo(k)); } catch { setMal(true); } };
  return html`<${Cabeza} t=${g.n} sub=${g.p} atras="equipo" der=${html`<${Letra} q=${k} n=${g.n} t="54"/>`}/><div class="ancho"><div>
    <div class="h"><h2>${n1(g.tabs.length, 'pantalla')}</h2></div>${g.tabs.map(t => { const [nom, ve, hace, ya] = PANT[t], h = hace(k), a = ya(s, k); return html`<div class="pant" key=${t}><span class="sello visita" style="width:46px;height:46px"><${I} n=${t}/></span><div><b>${nom}</b>${a && html`<em>${a}</em>`}<dl><dt>Ve</dt><dd>${ve}</dd><dt>Puede</dt><dd>${h || 'Solo mirar'}</dd></dl></div></div>`; })}</div>
    <div><div class="h"><h2>Avisos que recibe</h2></div>${av.length ? html`<ul class="lista">${av.map(x => html`<li><${I} n="campana" t="20"/>${x}</li>`)}</ul>` : html`<p class="vacio">Ninguno</p>`}
    <div class="h"><h2>Por voz puede</h2></div><ul class="lista">${ordenes(k).map(x => html`<li><${I} n="micro" t="20"/>${x}</li>`)}</ul>
    ${FALTA[k] && html`<div class="h"><h2>Todavía no tiene</h2></div><ul class="lista">${FALTA[k].map(x => html`<li><${I} n="reloj" t="20"/>${x}</li>`)}</ul>`}
    ${nube.conectada && html`<div class="h"><h2>Acceso</h2></div>${(mal || acc === 'mal') && html`<p class="mal" role="alert">No hay conexión. Prueba otra vez</p>`}<div class="dato"><span><b>${c ? html`<span class="cod">${c}</span>` : !acc || acc === 'mal' ? 'Entrada con clave' : acc[k] ? 'Ya entra' : 'Sin entrar'}</b><small>${c ? 'Vale 7 días, una sola vez' : 'El código sirve para poner su clave'}</small></span>${!c && html`<button class="bt m" onClick=${saca}>Código</button>`}</div>`}</div></div>`;
}

// Datos de ejemplo. Clientes, cantidades, aparadoras e importes son inventados.
export const SECC = {
  corte: { n: 'Corte', img: 'corte', cap: 600 },
  aparado: { n: 'Aparado', img: 'coser', cap: 160 },
  inyeccion: { n: 'Inyección', img: 'inyeccion', cap: 330 },
  vulcanizado: { n: 'Vulcanizado', img: 'vulcanizado', cap: 240 },
  vias: { n: 'Vías', img: 'vias', cap: 400 },
  embalaje: { n: 'Embalaje', img: 'embalaje', cap: 900 },
  camion: { n: 'Camión', img: 'camion', cap: 0 }
};
// Pares por día: cifras de ejemplo, hay que sustituirlas por las medidas en planta.
export const ORDEN = Object.keys(SECC);
export const FASES = ['Rebajar', 'Coser', 'Forro', 'Ribete', 'Repaso'];
export const TAREA = { tejido: { s: 'corte', n: 'Corte de tejido' }, plantas: { s: 'corte', n: 'Corte de plantas' }, inyeccion: { s: 'inyeccion', n: 'Inyección' }, vulcanizado: { s: 'vulcanizado', n: 'Vulcanizado' }, vias: { s: 'vias', n: 'Vías' }, embalaje: { s: 'embalaje', n: 'Embalaje' } };

export const GENTE = {
  antonio: { n: 'Antonio', p: 'Dirección', tabs: ['hoy', 'prioridades', 'fabrica', 'negocio'] },
  jaime: { n: 'Jaime', p: 'Dirección y reparto', tabs: ['hoy', 'ruta', 'prioridades', 'fabrica'] },
  cati: { n: 'Cati', p: 'Pedidos', tabs: ['pedidos', 'prioridades', 'fabrica'] },
  jonathan: { n: 'Jonathan', p: 'Comercial', tabs: ['marcha', 'calendario', 'estudio', 'carga'] },
  marina: { n: 'Marina', p: 'Vías', tabs: ['puesto', 'material', 'carga'], tarea: 'vias' },
  ruben: { n: 'Rubén', p: 'Corte de tejido', tabs: ['puesto'], tarea: 'tejido' },
  juancarlos: { n: 'Juan Carlos', p: 'Corte de plantas', tabs: ['puesto'], tarea: 'plantas' },
  coronel: { n: 'Coronel', p: 'Inyección', tabs: ['puesto'], tarea: 'inyeccion' },
  alhama: { n: 'Alhama', p: 'Vulcanizado', tabs: ['puesto'], tarea: 'vulcanizado' },
  jordi: { n: 'Jordi', p: 'Embalaje', tabs: ['puesto', 'material'], tarea: 'embalaje' },
  manolo: { n: 'Manolo', p: 'Almacén', tabs: ['carga', 'material'] }
};
export const JEFE = { corte: ['ruben', 'juancarlos'], aparado: ['jaime'], inyeccion: ['coronel'], vulcanizado: ['alhama'], vias: ['marina'], embalaje: ['jordi'], camion: ['manolo'] };
export const APARADORAS = {
  pilar: { n: 'Pilar Navarro', c: 'Pilar' }, ana: { n: 'Ana Belén Soler', c: 'Ana Belén' },
  carmen: { n: 'Carmen Ruiz', c: 'Carmen' }, reme: { n: 'Reme López', c: 'Reme' }
};
export const CLIENTES = {
  douce: { n: 'Maison Douce', pais: 'Francia', anual: [212, 248], color: '#17766E' },
  confort: { n: 'Confort Plus', pais: 'España', anual: [164, 171], color: '#C2571A' },
  nordika: { n: 'Nordika Home', pais: 'Dinamarca', anual: [98, 139], color: '#3C5A99' },
  textil: { n: 'Textil Sol', pais: 'España', anual: [121, 104], color: '#8A3F6B' }
};
// Día laborable número k contando desde hoy
export function dia(k) { const d = new Date(); d.setHours(0, 0, 0, 0); while (k > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) k--; } return d; }
export function nomDia(k) {
  if (k <= 0) return 'hoy'; const d = dia(k), h = dia(0), dif = Math.round((d - h) / 864e5);
  return dif === 1 ? 'mañana' : ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][d.getDay()] + ' ' + d.getDate();
}
// Fechas de calendario como texto: 2026-12-24
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function nomFecha(f) {
  const [a, m, d] = f.split('-').map(Number), x = new Date(a, m - 1, d), dif = Math.round((x - dia(0)) / 864e5);
  return dif === 0 ? 'hoy' : dif === 1 ? 'mañana' : `${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][x.getDay()]} ${d} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][m - 1]}`;
}
const curva = [.1, .15, .2, .2, .2, .15], T0 = [36, 37, 38, 39, 40, 41];
const tallas = p => { let r = p; return T0.map((t, i) => { const v = i === 5 ? r : Math.round(p * curva[i] / 2) * 2; r -= v; return [t, v]; }).filter(x => x[1] > 0); };
// Un pedido puede llevar varias notas, una por modelo
const PED = { c1: '088', c2: '089', c3: '090', c4: '092', 344: '091', 347: '091', 352: '091' };
const N = (id, m, z, cam, ruta, i, pares, x = {}) => ({ id, ped: PED[id] || PED[cam], m, z, cam, ruta, i, pares, s: tallas(pares), t: {}, log: [], ...x });
export function inicio() {
  const ya = Date.now(), H = 36e5;
  return {
    v: 1, yo: null, oscuro: false,
    notas: [
      N('341', 'Cuadros cerrada', 'cuad', 'c1', 'inyeccion', 4, 420, { t: { embalaje: { e: 'marcha', h: { 36: 42, 37: 64, 38: 84 }, t0: ya - 1.4 * H, ms: 0 } } }),
      N('338', 'Clásica caucho', 'clas', 'c1', 'vulcanizado', 4, 360),
      N('334', 'Clásica caucho', 'clas', 'c1', 'vulcanizado', 3, 240, { t: { vias: { e: 'pausa', h: { 36: 24 }, ms: .6 * H } } }),
      N('336', 'Gris lana', 'gris', 'c2', 'inyeccion', 1, 60, { ap: { q: 'ana', d: 9, f: 5 } }),
      N('343', 'Velcro confort', 'lisa', 'c2', 'inyeccion', 2, 216, { t: { inyeccion: { e: 'marcha', h: { 36: 22 }, t0: ya - .7 * H, ms: 0 } } }),
      N('328', 'Cuadros cerrada', 'cuad', 'c2', 'inyeccion', 1, 96, { ap: { q: 'pilar', d: 5, f: 5 } }),
      N('345', 'Cuadros cerrada', 'cuad', 'c3', 'inyeccion', 2, 300),
      N('339', 'Clásica caucho', 'clas', 'c3', 'vulcanizado', 2, 180),
      N('344', 'Zueco borrego', 'forr', 'c3', 'vulcanizado', 1, 84, { ap: { q: 'pilar', d: 3, f: 1 } }),
      N('331', 'Clásica caucho', 'clas', 'c3', 'vulcanizado', 1, 72, { ap: { q: 'carmen', d: 4, f: 2 } }),
      N('347', 'Zueco flores', 'flor', 'c3', 'inyeccion', 1, 144, { ap: { q: 'reme', d: 2, f: 0 } }),
      N('352', 'Zueco borrego', 'forr', 'c3', 'vulcanizado', 0, 144),
      N('346', 'Velcro confort', 'lisa', 'c4', 'inyeccion', 1, 60, { para: 'carmen' }),
      N('350', 'Zueco flores', 'flor', 'c4', 'inyeccion', 1, 72, { para: 'ana' }),
      N('351', 'Cuadros cerrada', 'cuad', 'c4', 'inyeccion', 0, 480, { t: { plantas: { e: 'hecho', h: {} } } }),
      N('353', 'Zueco flores', 'flor', 'c4', 'inyeccion', 0, 312),
      N('326', 'Cuadros cerrada', 'cuad', 'c1', 'inyeccion', 5, 480, { car: 40 }),
      N('329', 'Zueco borrego', 'forr', 'c1', 'vulcanizado', 5, 360, { car: 18 }),
      N('330', 'Velcro confort', 'lisa', 'c2', 'inyeccion', 5, 240, { car: 0 })
    ],
    camiones: { c1: { cli: 'douce', d: 1, h: '07:30', q: 'Camión del cliente' }, c2: { cli: 'confort', d: 2, h: '10:00', q: 'Camión propio' }, c3: { cli: 'nordika', d: 5, h: '08:00', q: 'Camión del cliente' }, c4: { cli: 'textil', d: 9, h: '12:00', q: 'Camión propio' } },
    maquinas: [{ id: 'INY-01', e: 'parada', t: ya - 2.2 * H, por: 'No cierra el molde' }, { id: 'INY-02', e: 'marcha', nota: '343' }, { id: 'INY-03', e: 'marcha', nota: '343' }, { id: 'INY-04', e: 'libre' }],
    ruta: { orden: ['pilar', 'carmen', 'reme', 'ana'], i: 0, on: false },
    material: [
      { id: 'eti', n: 'Etiquetas Maison Douce', q: 380, min: 800, max: 2400, paso: 100, u: 'etiqueta' }, { id: 'c45', n: 'Cajas de 45', q: 34, min: 40, max: 160, paso: 10, u: 'caja' },
      { id: 'c74', n: 'Cajas de 74', q: 96, min: 40, max: 160, paso: 10, u: 'caja' }, { id: 'per', n: 'Perchas', q: 1450, min: 600, max: 2000, paso: 50, u: 'percha' },
      { id: 'bol', n: 'Bolsas', q: 2100, min: 900, max: 3000, paso: 100, u: 'bolsa' }, { id: 'fil', n: 'Film', q: 11, min: 6, max: 24, paso: 1, u: 'film' }
    ],
    pedidos: [
      { id: '094', cli: 'nordika', cam: 'c4', m: 'Gris lana', z: 'gris', ruta: 'inyeccion', pares: 360, mat: { tejido: 1, suela: 1, etiquetas: 1, cajas: 1 } },
      { id: '095', cli: 'textil', cam: 'c4', m: 'Zueco borrego', z: 'forr', ruta: 'vulcanizado', pares: 240, mat: { tejido: 0, suela: 1, etiquetas: 1, cajas: 1 } },
      { id: '096', cli: 'douce', cam: 'c4', m: 'Clásica caucho', z: 'clas', ruta: 'vulcanizado', pares: 480, mat: { tejido: 1, suela: 0, etiquetas: 0, cajas: 1 } }
    ],
    tareas: [
      { id: 1, n: 'Ordenar el almacén de etiquetas', q: 'Marina', img: 'almacen', e: 1 }, { id: 2, n: 'Limpiar y asegurar inyección', q: 'Coronel', img: 'inyeccion', e: 0 },
      { id: 3, n: 'Contar y etiquetar troqueles', q: 'Juan Carlos', img: 'corte', e: 0 }, { id: 4, n: 'Cajas de ribetes por colores', q: 'Rubén', img: 'embalaje', e: 2 }
    ],
    avisos: [
      { id: 'a1', tipo: 'camion', cam: 'c1', para: ['antonio', 'jaime', 'manolo'], t: ya - .2 * H },
      { id: 'a2', tipo: 'recoger', nota: '336', para: ['antonio', 'jaime'], t: ya - 1 * H },
      { id: 'a3', tipo: 'parada', maq: 'INY-01', para: ['antonio', 'jaime', 'coronel'], t: ya - 2.2 * H },
      { id: 'a4', tipo: 'falta', nota: '338', talla: 39, c: 4, que: 'Costura abierta', de: 'Jordi', para: ['antonio', 'jaime', 'cati'], t: ya - 3 * H },
      { id: 'a5', tipo: 'material', mat: 'eti', para: ['cati', 'marina', 'antonio'], t: ya - 4 * H },
      { id: 'a6', tipo: 'pasa', nota: '346', a: 'aparado', de: 'Rubén', para: ['jaime'], t: ya - 5 * H },
      { id: 'a7', tipo: 'pasa', nota: '345', a: 'inyeccion', de: 'Jaime', para: ['coronel', 'antonio'], t: ya - 6 * H }
    ],
    disenos: [], logos: {},
    citas: [
      { id: 'c1', tipo: 'visita', cli: 'confort', t: '', f: iso(dia(1)), h: '10:00', fin: '' }, { id: 'c2', tipo: 'muestra', cli: 'douce', t: 'Enviar 2 pares de cuadros', f: iso(dia(3)), h: '', fin: '' },
      { id: 'c3', tipo: 'otro', cli: 'nordika', t: 'Llamar por la reposición', f: iso(dia(3)), h: '12:30', fin: '' }, { id: 'c4', tipo: 'feria', cli: '', t: 'Feria de calzado', f: iso(dia(14)), h: '', fin: iso(dia(16)) }
    ]
  };
}
export const SEMANAS = [1980, 2210, 2105, 2340, 2160, 2420, 2290, 1740], OBJ = 2300;
export const RITMO = { corte: [510, 600], aparado: [118, 160], inyeccion: [268, 330], vulcanizado: [226, 240], vias: [372, 400], embalaje: [820, 900] };

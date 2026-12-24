// Une lo que he cambiado yo (de base a mio) con lo que hay ahora en el servidor (suyo).
const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x), orden = (k, v) => obj(v) ? Object.fromEntries(Object.keys(v).sort().map(c => [c, v[c]])) : v;
const txt = x => JSON.stringify(x, orden); // el servidor devuelve las claves en otro orden
export const igual = (a, b) => a === b || txt(a) === txt(b);
const SUMA = new Set(['q', 'car']); // cantidades que dos personas pueden mover a la vez
const conId = l => l.length > 0 && l.every(x => obj(x) && 'id' in x);
export function mezcla(base, mio, suyo, k) {
  if (igual(mio, base)) return suyo; if (igual(suyo, base) || igual(suyo, mio)) return mio;
  if (SUMA.has(k) && [mio, suyo].every(x => typeof x === 'number')) return Math.max(0, suyo + mio - (base || 0));
  if (Array.isArray(mio) && Array.isArray(suyo)) {
    const b = Array.isArray(base) ? base : [];
    if (k === 'log') { const B = new Set(b.map(txt)), M = new Set(mio.map(txt)), Y = new Set(suyo.map(txt)); return [...mio.filter(x => !B.has(txt(x)) && !Y.has(txt(x))), ...suyo.filter(x => !B.has(txt(x)) || M.has(txt(x)))].sort((x, y) => y.t - x.t); }
    if (conId([...b, ...mio, ...suyo])) return lista(b, mio, suyo);
    return mio;
  }
  if (obj(mio) && obj(suyo)) {
    const b = obj(base) ? base : {}, r = {};
    for (const c of new Set([...Object.keys(suyo), ...Object.keys(mio)])) { const v = mezcla(b[c], mio[c], suyo[c], c); if (v !== undefined) r[c] = v; }
    return r;
  }
  return mio;
}
function lista(b, mio, suyo) {
  const B = new Map(b.map(x => [x.id, x])), M = new Map(mio.map(x => [x.id, x])), Y = new Map(suyo.map(x => [x.id, x])), R = new Map();
  for (const id of new Set([...Y.keys(), ...M.keys()])) {
    if (B.has(id) && (!M.has(id) || !Y.has(id))) continue; // alguien lo ha quitado
    R.set(id, !M.has(id) ? Y.get(id) : !Y.has(id) ? M.get(id) : mezcla(B.get(id), M.get(id), Y.get(id)));
  }
  const comun = l => l.filter(x => B.has(x.id) && M.has(x.id)).map(x => x.id), movido = !igual(comun(mio), comun(b));
  const [ord, otro] = movido ? [mio, suyo] : [suyo, mio], ids = ord.map(x => x.id).filter(i => R.has(i));
  otro.forEach((x, i) => { if (!R.has(x.id) || ids.includes(x.id)) return; const p = i ? ids.indexOf(otro[i - 1].id) : -1; ids.splice(i && p < 0 ? ids.length : p + 1, 0, x.id); });
  return ids.map(i => R.get(i));
}

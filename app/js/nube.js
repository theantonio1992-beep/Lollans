// Conexión con el servidor: entrada con clave y un único estado compartido con número de versión.
import conf from './config.js';
export const conectada = !!conf, abierta = !!conf?.abierta, conClave = conectada && !abierta; // abierta: copia de prueba compartida, sin claves
const KS = 'lollans-sesion-1'; let ses = null; try { ses = JSON.parse(localStorage.getItem(KS)); } catch {}
const pon = x => { ses = x; try { x ? localStorage.setItem(KS, JSON.stringify(x)) : localStorage.removeItem(KS); } catch {} };
export const dentro = () => !!ses?.persona, persona = () => ses?.persona;
export class Fuera extends Error {} // la sesión ya no vale
const pide = async (ruta, o = {}, tk) => {
  const r = await fetch(conf.url + ruta, { ...o, cache: 'no-store', signal: AbortSignal.timeout(15000), headers: { apikey: conf.clave, 'Content-Type': 'application/json', ...(tk && { Authorization: 'Bearer ' + tk }) } });
  const c = await r.json().catch(() => null); if (!r.ok) { const e = new Error(c?.error || c?.message || 'servidor'); e.estado = r.status; throw e; } return c;
};
const guardaSes = (r, p) => pon({ a: r.access_token, r: r.refresh_token, fin: Date.now() + r.expires_in * 1000, persona: p });
let renueva;
async function ficha() {
  if (!ses) throw new Fuera(); if (ses.fin - Date.now() > 60000) return ses.a;
  renueva ||= pide('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: ses.r }) }).then(r => guardaSes(r, ses.persona), e => { if (e.estado === 400 || e.estado === 401 || e.estado === 403) { pon(null); throw new Fuera(); } throw e; }).finally(() => { renueva = null; });
  await renueva; return ses.a;
}
const datos = async (ruta, o) => { const t = await ficha(); try { return await pide('/rest/v1/' + ruta, o, t); } catch (e) { if (e.estado === 401) { pon(null); throw new Fuera(); } throw e; } };
const rpc = (n, b) => datos('rpc/' + n, { method: 'POST', body: JSON.stringify(b) });
export async function entra(p, clave) {
  const r = await pide('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: p + '@lollans.invalid', password: clave }) });
  const f = await pide('/rest/v1/app_profiles?select=profile_key&active=is.true&auth_user_id=eq.' + r.user.id, {}, r.access_token);
  if (f[0]?.profile_key !== p) throw new Error('perfil'); guardaSes(r, p);
}
export const activa = (p, codigo, clave) => pide('/functions/v1/activar', { method: 'POST', body: JSON.stringify({ persona: p, codigo, clave }) });
export async function sale() { const t = ses?.a; pon(null); if (t) await pide('/auth/v1/logout?scope=local', { method: 'POST' }, t).catch(() => {}); }
export const soy = p => pon(p ? { persona: p } : null);
export const lee = rev => abierta ? pide('/rest/v1/rpc/prueba_lee', { method: 'POST', body: JSON.stringify({ p_rev: rev }) }) : datos('app_state?select=payload,revision&state_key=eq.fabrica&revision=gt.' + rev);
export const escribe = (rev, payload, op) => abierta ? pide('/rest/v1/rpc/prueba_escribe', { method: 'POST', body: JSON.stringify({ p_rev: rev, p_payload: payload, p_op: op }) }) : rpc('commit_app_state', { p_state_key: 'fabrica', p_expected_revision: rev, p_payload: payload, p_operation_id: op });
export const equipo = () => rpc('equipo', {});
export const codigo = p => rpc('crear_codigo', { p_persona: p });

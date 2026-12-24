// Oír y hablar con lo que ya trae el móvil. Sin claves ni servicios de fuera de la app.
const R = window.SpeechRecognition || window.webkitSpeechRecognition, syn = window.speechSynthesis, KM = 'lollans-voz';
export const puede = !!R;
let r = null, tm, prep = false, sorda = false; try { sorda = localStorage.getItem(KM) === 'no'; } catch {}
let e = { on: false, txt: '', err: '' }; const oy = new Set(), pon = x => { e = { ...e, ...x }; oy.forEach(f => f(e)); };
export const estado = () => e, oir = f => (oy.add(f), () => oy.delete(f)), muda = () => sorda;
const ERR = { 'not-allowed': 'Da permiso al micrófono en los ajustes del navegador', 'service-not-allowed': 'Aquí el micrófono no funciona. Abre la app en Safari o Chrome', 'audio-capture': 'No encuentro el micrófono', network: 'Sin conexión no puedo oírte. Puedes escribir', 'no-speech': 'No te he oído. Toca y habla' };
export function escucha(alFinal) {
  calla(); para(true); if (!R) return pon({ on: false, txt: '', err: 'Este navegador no deja hablar. Puedes escribir' });
  if (syn && !prep) { prep = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; syn.speak(u); } // el iPhone solo deja hablar si empieza con un toque
  const y = r = new R(); y.lang = 'es-ES'; y.interimResults = true; let t = '';
  y.onresult = v => { if (r !== y) return; t = [...v.results].map(x => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim(); pon({ txt: t }); clearTimeout(tm); tm = setTimeout(() => y.stop(), 1600); }; // algunos móviles no se paran solos
  y.onerror = v => { if (r === y && v.error !== 'aborted' && !t) pon({ err: ERR[v.error] || 'No te he oído. Toca y habla' }); };
  y.onend = () => { if (r !== y) return; r = null; clearTimeout(tm); pon({ on: false, ...(!t && !e.err && { err: ERR['no-speech'] }) }); if (t) alFinal(t); };
  pon({ on: true, txt: '', err: '' }); try { y.start(); } catch { r = null; pon({ on: false, err: ERR['no-speech'] }); }
}
export function para(tira) { clearTimeout(tm); if (!r) return; const y = r; if (tira) { r = null; try { y.abort(); } catch {} pon({ on: false, txt: '', err: '' }); } else y.stop(); }
export const calla = () => syn?.cancel();
export const silencia = x => { sorda = x; if (x) calla(); try { localStorage.setItem(KM, x ? 'no' : 'si'); } catch {} pon({}); };
const D = { dom: 'domingo', lun: 'lunes', mar: 'martes', mié: 'miércoles', jue: 'jueves', vie: 'viernes', sáb: 'sábado' }, M = { ene: 'enero', feb: 'febrero', mar: 'marzo', abr: 'abril', may: 'mayo', jun: 'junio', jul: 'julio', ago: 'agosto', sep: 'septiembre', oct: 'octubre', nov: 'noviembre', dic: 'diciembre' };
export const leible = t => t.replace(/(^|\s)(dom|lun|mar|mié|jue|vie|sáb) (\d+)(?: (ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)(?![a-z]))?/gi, (_, a, d, n, m) => `${a}${D[d.toLowerCase()]} ${n}${m ? ' de ' + M[m] : ''}`).replace(/(\d)\.(\d{3})/g, '$1$2').replace(/\b1 h\b/g, 'una hora').replace(/\b(\d+) h\b/g, '$1 horas');
export function di(t) { if (sorda || !syn) return; calla(); const u = new SpeechSynthesisUtterance(leible(t)); u.lang = 'es-ES'; const v = syn.getVoices().filter(x => x.lang.replace('_', '-') === 'es-ES'); if (v[0]) u.voice = v.find(x => x.localService) || v[0]; u.rate = 1.05; syn.speak(u); }

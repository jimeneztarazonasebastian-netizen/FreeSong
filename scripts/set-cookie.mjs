// Configura YOUTUBE_COOKIE en Vercel sin mostrar la cookie en pantalla.
// Uso:
//   1. Exporta las cookies de youtube.com con una extensión (formato cookies.txt).
//   2. Guarda el archivo como cookies.txt en la carpeta del proyecto.
//   3. node scripts/set-cookie.mjs
//   4. vercel --prod --yes
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { normalizeCookieInput } from '../api/_yt.js';

const candidates = [
  process.argv[2],
  'cookies.txt',
  'youtube-cookies.txt',
  'www.youtube.com_cookies.txt'
].filter(Boolean);

const file = candidates.find((name) => fs.existsSync(path.resolve(name)));
if (!file) {
  console.error('No encontré cookies.txt. Exporta las cookies de youtube.com y guárdalas en la carpeta del proyecto.');
  process.exit(1);
}

const raw = fs.readFileSync(path.resolve(file), 'utf8');

const cookie = normalizeCookieInput(raw);
if (!cookie) {
  console.error('El archivo no contiene cookies válidas.');
  process.exit(1);
}

const names = cookie.split(';').map((p) => p.split('=')[0].trim()).filter(Boolean);
console.log(`Cookies detectadas: ${names.length}`);
console.log(`Cookies de sesión: ${names.filter((n) => /^(SID|HSID|SSID|APISID|SAPISID|LOGIN_INFO|__Secure-|__Host-)/.test(n)).length}`);

if (!names.some((n) => /^(SID|__Secure-1PSID|__Secure-3PSID|LOGIN_INFO)$/.test(n))) {
  console.error('No encuentro una cookie de sesión (SID o LOGIN_INFO). Inicia sesión en YouTube antes de exportar.');
  process.exit(1);
}

console.log('Guardando YOUTUBE_COOKIE en Vercel (Production)...');

// La cookie va por stdin: no queda en el historial ni en los argumentos del proceso.
// `shell: true` es necesario en Windows porque vercel es un .cmd.
const result = spawnSync(
  'vercel',
  ['env', 'add', 'YOUTUBE_COOKIE', 'production', '--force', '--sensitive', '--yes'],
  { input: cookie, stdio: ['pipe', 'inherit', 'inherit'], shell: true }
);

if (result.status !== 0) {
  console.error('No se pudo guardar la variable en Vercel.');
  process.exit(result.status || 1);
}

console.log('Listo. Ahora ejecuta: vercel --prod --yes');

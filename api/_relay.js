// api/_relay.js - Relay de audio vía instancias Invidious.
//
// Desde la IP de Vercel, YouTube responde 403 a cualquier descarga de
// googlevideo (bloqueo por reputación de IP), aunque la API de player sí
// funcione con cookies. Una instancia Invidious con `local=true` resuelve el
// vídeo y además sirve el audio desde su propia IP, así que el proxy de Vercel
// solo tiene que reenviar bytes de la instancia. Es la única vía que entrega
// audio y descargas funcionando a la vez desde producción.
//
// INVIDIOUS_INSTANCES permite añadir o reemplazar la lista (separada por comas).

import { verifiedRecordingAlternates } from '../services/mixer/recording-alternates.mjs';

// El proxy y el reproductor admiten también el videoclip oficial del mismo
// sencillo. El mezclador conserva sus propias preferencias de audio de álbum.
export const streamAlternates = Object.freeze({
  ...verifiedRecordingAlternates,
  lYBUbBu4W08: 'dQw4w9WgXcQ', // Rick Astley, Never Gonna Give You Up (3:34)
  dQw4w9WgXcQ: 'lYBUbBu4W08',
  tYvFa2ARD24: 'OPf0YbXqDm0', // Mark Ronson y Bruno Mars, Uptown Funk (4:30)
  OPf0YbXqDm0: 'tYvFa2ARD24'
});

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Safari/605.1.15';

const DEFAULT_INSTANCES = ['https://eu.yt.chocolatemoo53.com', 'https://yt.chocolatemoo53.com'];

function configuredInstances() {
  const fromEnv = String(process.env.INVIDIOUS_INSTANCES || '')
    .split(',')
    .map((value) => {
      try {
        const url = new URL(value.trim());
        if (url.protocol === 'https:' && !url.username && !url.password &&
            url.pathname === '/' && !url.search && !url.hash) return url.origin;
      } catch {}
      return null;
    }).filter(Boolean);
  return fromEnv.length ? [...new Set(fromEnv)] : DEFAULT_INSTANCES;
}

const RESOLVE_TIMEOUT_MS = 4000;
const BAD_TTL_MS = 5 * 60 * 1000;

// Instancia que respondió bien la última vez: se prueba primero.
let preferred = '';
// Instancias caídas: no se reintentan en cada fragmento de cada canción.
const badUntil = new Map();

export function relayInstances() {
  return configuredInstances();
}

export async function resolveRelayAudio(videoId, wantedItag, excluded = []) {
  const all = configuredInstances().filter(base => !excluded.includes(base));
  const order = preferred && all.includes(preferred) ? [preferred, ...all.filter((i) => i !== preferred)] : all;
  const errors = [];

  // Si todas están marcadas como caídas (o solo hay una), se reintentan igual:
  // un corte momentáneo no debe dejar la app sin audio durante minutos.
  const healthy = order.filter((base) => (badUntil.get(base) || 0) <= Date.now());
  const candidates = [...healthy, ...order.filter(base => !healthy.includes(base))];

  for (const base of candidates) {
    try {
      const target = await resolveFrom(base, videoId, wantedItag);
      preferred = base;
      badUntil.delete(base);
      return target;
    } catch (e) {
      if (e.instanceFault) {
        badUntil.set(base, Date.now() + BAD_TTL_MS);
        errors.push(`${hostOf(base)}: ${e.message}`);
      } else {
        // Es un problema de este vídeo, no de la instancia.
        errors.push(`${hostOf(base)}: ${e.message}`);
      }
    }
  }

  throw new Error(errors.join(' | ') || 'sin relays Invidious configurados');
}

function hostOf(base) {
  try {
    return new URL(base).host;
  } catch {
    return base;
  }
}

const AUDIO_ITAGS = new Set(['139', '140', '141', '249', '250', '251']);

export function relayMediaUrl(value, relay, from = relay) {
  if (typeof value !== 'string' || !value) return null;
  try {
    const url = new URL(value, from);
    const companion = (relay === DEFAULT_INSTANCES[0] && /^eu\.yt-comp\d+\.chocolatemoo53\.com$/.test(url.hostname)) ||
      (relay === DEFAULT_INSTANCES[1] && /^yt-comp\d+\.chocolatemoo53\.com$/.test(url.hostname));
    if (url.protocol === 'https:' && !url.username && !url.password && !url.hash &&
        (url.origin === relay || (companion && !url.port)) &&
        /^\/(?:companion\/)?videoplayback$/.test(url.pathname)) return url;
  } catch {}
  return null;
}

// Invidious no siempre incluye `mimeType`, así que el tipo se deduce del itag o
// de la propia URL proxeada.
function isAudioFormat(f) {
  if (!f || !f.url) return false;
  const mime = String(f.mimeType || f.type || '');
  if (/^audio\//.test(mime)) return true;
  if (AUDIO_ITAGS.has(String(f.itag))) return true;
  try {
    return /audio/i.test(new URL(f.url).searchParams.get('mime') || '');
  } catch {
    return false;
  }
}

function mimeOf(f) {
  const declared = String(f.mimeType || f.type || '');
  if (/^audio\//.test(declared)) return declared;
  const itag = String(f.itag);
  return itag === '251' || itag === '250' || itag === '249' ? 'audio/webm' : 'audio/mp4';
}

function sizeOf(f) {
  if (Number(f.clen) > 0) return Number(f.clen);
  if (Number(f.contentLength) > 0) return Number(f.contentLength);
  try {
    return Number(new URL(f.url).searchParams.get('clen')) || 0;
  } catch {
    return 0;
  }
}

async function resolveFrom(base, videoId, wantedItag) {
  let res;
  try {
    res = await fetch(`${base}/api/v1/videos/${encodeURIComponent(videoId)}?local=true`, {
      headers: { 'User-Agent': UA, Accept: 'application/json' },
      signal: AbortSignal.timeout(RESOLVE_TIMEOUT_MS), redirect: 'error'
    });
  } catch (e) {
    throw fault(`sin respuesta (${e.message})`);
  }
  if (!res.ok) {
    await res.body?.cancel().catch(() => {});
    throw fault(`HTTP ${res.status}`);
  }

  let data;
  try {
    data = await res.json();
  } catch {
    throw fault('respuesta no JSON');
  }
  if (!data || typeof data !== 'object') throw fault('respuesta vacía');
  if (data.error) throw videoError(String(data.error));
  if (data.videoId && data.videoId !== videoId) throw videoError('la instancia devolvió otro identificador');

  const formats = (data.adaptiveFormats || []).filter(isAudioFormat);
  if (!formats.length) throw videoError('sin formatos de audio');

  const byItag = (n) => formats.find((f) => String(f.itag) === String(n));
  const ordered = [
    wantedItag ? byItag(wantedItag) : null,
    byItag(140),
    byItag(139),
    formats.find((f) => /^audio\/mp4/.test(mimeOf(f))),
    ...formats
  ].filter(Boolean);
  for (const fmt of ordered) {
    const url = relayMediaUrl(fmt.url, base);
    if (url) return { url: url.href, ua: UA, itag: fmt.itag, mimeType: mimeOf(fmt),
      size: sizeOf(fmt), noCookie: true, relay: base };
  }
  throw videoError('la instancia no entregó una URL de audio admitida');
}

function fault(message) {
  const err = new Error(message);
  err.instanceFault = true;
  return err;
}

function videoError(message) {
  const err = new Error(message);
  err.instanceFault = false;
  return err;
}

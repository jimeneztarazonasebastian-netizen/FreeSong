import assert from 'node:assert/strict';
import handler, { parseStreamRange, serveBuffer } from '../../api/stream.js';
import { relayInstances } from '../../api/_relay.js';

const audio = Buffer.from('0123456789');
const respond = (raw, full = false, method = 'GET') => serveBuffer(
  audio, { method, headers: raw ? { range: raw } : {} }, null, false, parseStreamRange(raw, full), full
);

for (const raw of ['bytes=-', 'bytes=-0', 'bytes=8-2', 'bytes=0-1,4-5', 'bytes=9007199254740992-', 'xbytes=0-1']) {
  assert.equal(parseStreamRange(raw), null, `Debe rechazar ${raw}`);
}
assert.equal(parseStreamRange('bytes=0-99999999').header, 'bytes=0-2097151');
assert.equal(parseStreamRange('bytes=-99999999').header, 'bytes=-2097152');
assert.equal(parseStreamRange('bytes=4-', true).header, 'bytes=4-');

for (const [range, expected, contentRange] of [
  ['bytes=0-1', '01', 'bytes 0-1/10'],
  ['bytes=8-', '89', 'bytes 8-9/10'],
  ['bytes=-3', '789', 'bytes 7-9/10'],
  ['bytes=-100', '0123456789', 'bytes 0-9/10'],
  ['bytes=5-99', '56789', 'bytes 5-9/10']
]) {
  const res = respond(range);
  assert.equal(res.status, 206);
  assert.equal(res.headers.get('content-range'), contentRange);
  assert.equal(await res.text(), expected);
}
const invalid = respond('bytes=10-');
assert.equal(invalid.status, 416, 'Un seek fuera del audio no debe regresar al inicio');
assert.equal(invalid.headers.get('content-range'), 'bytes */10');
assert.equal(await invalid.text(), '');
const full = respond(null, true);
assert.equal(full.status, 200);
assert.equal(full.headers.get('content-range'), null);
assert.equal(full.headers.get('cache-control'), 'private, no-store');
assert.equal(await full.text(), '0123456789');
assert.equal(await respond('bytes=3-5', true).text(), '345', 'full no debe ampliar un rango explícito');
const head = respond(null, false, 'HEAD');
assert.equal(head.status, 200);
assert.equal(head.headers.get('content-length'), '10');
assert.equal(await head.text(), '');

// Mismo comportamiento para la respuesta de Node usada por Vercel.
const nodeRes = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(body) { this.body = body; } };
serveBuffer(audio, { method: 'GET', headers: { range: 'bytes=11-' } }, nodeRes, true, parseStreamRange('bytes=11-'), false);
assert.equal(nodeRes.statusCode, 416);
assert.equal(nodeRes.headers['Content-Range'], 'bytes */10');

// La ruta completa conserva un 416 del relay, sin descargar otra canción.
const originalFetch = globalThis.fetch;
const savedRelays = process.env.INVIDIOUS_INSTANCES;
let requests = 0;
try {
  process.env.INVIDIOUS_INSTANCES = 'https://eu.yt.chocolatemoo53.com';
  globalThis.fetch = async (url) => {
    requests++;
    if (String(url).includes('/api/v1/videos/')) {
      return Response.json({ adaptiveFormats: [{ itag: 140, mimeType: 'audio/mp4', url: '/videoplayback' }] });
    }
    if (String(url) === 'https://eu.yt.chocolatemoo53.com/videoplayback') {
      return Response.redirect('https://eu.yt-comp5.chocolatemoo53.com/companion/videoplayback', 302);
    }
    assert.equal(String(url), 'https://eu.yt-comp5.chocolatemoo53.com/companion/videoplayback');
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */10' } });
  };
  const response = await handler({ method: 'GET', url: '/api/stream?id=range-test-1&itag=140', headers: { range: 'bytes=20-' } });
  assert.equal(response.status, 416);
  assert.equal(response.headers.get('content-range'), 'bytes */10');
  assert.equal(requests, 3, 'Un rango inválido no debe disparar respaldos externos');
} finally {
  if (savedRelays === undefined) delete process.env.INVIDIOUS_INSTANCES;
  else process.env.INVIDIOUS_INSTANCES = savedRelays;
  globalThis.fetch = originalFetch;
}

const requestedHosts = [];
try {
  process.env.INVIDIOUS_INSTANCES = 'https://relay-one.test, https://relay-two.test/, https://relay-two.test, https://test:demo@invalid.test, https://invalid.test/?demo=1, http://invalid.test';
  assert.deepEqual(relayInstances(), ['https://relay-one.test', 'https://relay-two.test']);
  globalThis.fetch = async (input, options) => {
    const url = new URL(input);
    requestedHosts.push(url.host + url.pathname);
    if (url.pathname.startsWith('/api/v1/videos/')) {
      return Response.json({ adaptiveFormats: [{ itag: 140, mimeType: 'audio/mp4', url: '/videoplayback' }] });
    }
    assert.equal(options.headers.Range, 'bytes=0-1');
    assert.equal(options.redirect, 'manual');
    if (url.hostname === 'relay-one.test') return Response.redirect('https://outside-relays.test/videoplayback', 302);
    assert.equal(url.hostname, 'relay-two.test');
    return new Response('01', { status: 206, headers: { 'Content-Range': 'bytes 0-1/10', 'Content-Type': 'audio/mp4' } });
  };
  const response = await handler({ method: 'GET', url: '/api/stream?id=relay-fallback&itag=140', headers: { range: 'bytes=0-1' } });
  assert.equal(response.status, 206);
  assert.equal(await response.text(), '01');
  assert.deepEqual(requestedHosts, [
    'relay-one.test/api/v1/videos/relay-fallback', 'relay-one.test/videoplayback',
    'relay-two.test/api/v1/videos/relay-fallback', 'relay-two.test/videoplayback'
  ]);
} finally {
  if (savedRelays === undefined) delete process.env.INVIDIOUS_INSTANCES;
  else process.env.INVIDIOUS_INSTANCES = savedRelays;
  globalThis.fetch = originalFetch;
}

const numbVideo = 'kXYiU_JCYtU';
const audiusStart = await handler({ method: 'GET', url: '/api/stream?id=audius%3A6kPrmyl', headers: { range: 'bytes=0-1023' } });
assert.equal(audiusStart.status, 307);
assert.equal(audiusStart.headers.get('location'), 'https://api.audius.co/v1/tracks/6kPrmyl/stream?app_name=FreeSong');
const numbAlbum = 'u-IcadiJCrE';
const numbRequests = [];
let videoAvailable = true;
let delayedVideo;
const numbRange = (range, params = '') => handler({
  method: 'GET',
  url: `/api/stream?id=${numbVideo}&itag=140&audio=1${params}`,
  headers: { range }
});
try {
  process.env.INVIDIOUS_INSTANCES = 'https://relay-one.test';
  globalThis.fetch = async (input, options) => {
    const url = new URL(input);
    numbRequests.push(url.pathname);
    const id = url.searchParams.get('id') || url.pathname.split('/').at(-1);
    assert.ok(id === numbVideo || id === numbAlbum, 'Solo se prueba la publicación exacta o la del álbum verificado');
    if (url.pathname.startsWith('/api/v1/videos/')) {
      return Response.json({ videoId: id, adaptiveFormats: [{ itag: 140, mimeType: 'audio/mp4', url: '/videoplayback?id=' + id }] });
    }
    if (id === numbVideo && !videoAvailable) return new Response('No disponible', { status: 403 });
    if (id === numbVideo && delayedVideo) await delayedVideo;
    const bytes = id === numbVideo ? 'abcdefghij' : '0123456789';
    const [, start, end] = /^bytes=(\d+)-(\d+)$/.exec(options.headers.Range).map(Number);
    if (start >= bytes.length) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${bytes.length}` } });
    }
    return new Response(bytes.slice(start, end + 1), {
      status: 206, headers: { 'Content-Type': 'audio/mp4', 'Content-Range': `bytes ${start}-${end}/${bytes.length}` }
    });
  };

  const exact = await numbRange('bytes=0-2', '&title=Numb&artist=Linkin%20Park&dur=187');
  assert.equal(exact.status, 206);
  assert.equal(await exact.text(), 'abc');
  assert.deepEqual(numbRequests.splice(0), [`/api/v1/videos/${numbVideo}`, '/videoplayback']);

  videoAvailable = false;
  const fallback = await numbRange('bytes=0-2', '&backup=1');
  assert.equal(fallback.status, 206);
  assert.equal(fallback.headers.get('content-range'), 'bytes 0-2/10');
  assert.equal(await fallback.text(), '012');
  assert.deepEqual(numbRequests.splice(0), [
    `/api/v1/videos/${numbVideo}`, '/videoplayback',
    `/api/v1/videos/${numbAlbum}`, '/videoplayback'
  ]);

  videoAvailable = true;
  const seek = await numbRange('bytes=6-8');
  assert.equal(seek.status, 206);
  assert.equal(seek.headers.get('content-range'), 'bytes 6-8/10');
  assert.equal(await seek.text(), '678');
  const pastEnd = await numbRange('bytes=20-21');
  assert.equal(pastEnd.status, 416);
  assert.equal(pastEnd.headers.get('content-range'), 'bytes */10');
  assert.deepEqual(numbRequests, ['/videoplayback', '/videoplayback'],
    'Los rangos reutilizan el respaldo aunque el videoclip vuelva a responder');

  let releaseVideo;
  delayedVideo = new Promise(resolve => { releaseVideo = resolve; });
  try {
    const fastAlbum = await Promise.race([
      numbRange('bytes=0-2', '&backup=1'),
      new Promise((_, reject) => { setTimeout(() => reject(new Error('El original lento impide abrir el álbum')), 6000).unref(); })
    ]);
    assert.equal(await fastAlbum.text(), '012');
  } finally { releaseVideo(); }
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(await (await numbRange('bytes=3-5')).text(), '345', 'El original tardío no debe cambiar el archivo entre rangos');
  // Una misma URL de respaldo debe servir el mismo archivo incluso si el
  // original vuelve a estar disponible justo antes de un seek.
  delayedVideo = null;
  videoAvailable = false;
  const retry = '&backup=1&r=1797082676518';
  assert.equal(await (await numbRange('bytes=0-2', retry)).text(), '012');
  videoAvailable = true;
  numbRequests.length = 0;
  assert.equal(await (await numbRange('bytes=3-5', retry)).text(), '345');
  assert.deepEqual(numbRequests, ['/videoplayback'], 'No se resuelven metadatos por cada fragmento del respaldo');
  assert.equal(await (await numbRange('bytes=0-2', '&backup=1&r=1797082676519')).text(), 'abc');
  assert.equal(await (await numbRange('bytes=6-8', retry)).text(), '678');
} finally {
  if (savedRelays === undefined) delete process.env.INVIDIOUS_INSTANCES;
  else process.env.INVIDIOUS_INSTANCES = savedRelays;
  globalThis.fetch = originalFetch;
}
// El catálogo en español enlaza los artistas con «y». El relay usa comas.
try {
  process.env.INVIDIOUS_INSTANCES = 'https://relay-one.test';
  const opened = [];
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    if (url.pathname === '/api/v1/search') {
      const song = { title: 'J. Balvin, Willy William - Mi Gente (Audio)', lengthSeconds: 185, author: 'Canal' };
      return Response.json([
        { ...song, videoId: 'bad-remix', title: song.title + ' (Remix)' },
        { ...song, videoId: 'bad-artist', title: 'Mi Gente', author: 'Bal' },
        { ...song, videoId: 'bad-length', lengthSeconds: 380 },
        { ...song, videoId: 'good-credit' }
      ]);
    }
    if (url.pathname.startsWith('/api/v1/videos/')) {
      const id = url.pathname.split('/').at(-1);
      opened.push(id);
      if (id === 'uFuAHzHOGYQ') return new Response(null, { status: 500 });
      return Response.json({ videoId: id, adaptiveFormats: [{ itag: 140, mimeType: 'audio/mp4', url: '/videoplayback' }] });
    }
    return new Response('abc', { status: 206, headers: { 'Content-Type': 'audio/mp4', 'Content-Range': 'bytes 0-2/10' } });
  };
  const result = await handler({ method: 'GET', headers: { range: 'bytes=0-2' },
    url: '/api/stream?id=uFuAHzHOGYQ&itag=140&title=Mi%20Gente&artist=J%20Balvin%20y%20Willy%20William&dur=186' });
  assert.equal(result.status, 206);
  assert.deepEqual(opened, ['uFuAHzHOGYQ', 'good-credit']);

  opened.length = 0;
  const catalogId = '5qZQEq_C3vc';
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    if (url.pathname === '/api/v1/search') {
      const match = { title: 'Linkin Park - Numb (Audio)', author: 'Linkin Park', lengthSeconds: 188 };
      return Response.json([
        { ...match, videoId: numbAlbum }, { ...match, videoId: catalogId },
        { ...match, videoId: 'wrong-cut', lengthSeconds: 195 },
        { ...match, videoId: 'live-version', title: 'Numb (Live)' },
        { ...match, videoId: 'same-song', lengthSeconds: 187 }
      ]);
    }
    if (url.pathname.startsWith('/api/v1/videos/')) {
      const id = url.pathname.split('/').at(-1);
      opened.push(id);
      if (id !== 'same-song') return new Response(null, { status: 502 });
      return Response.json({ videoId: id, adaptiveFormats: [{ itag: 140, mimeType: 'audio/mp4', url: '/videoplayback' }] });
    }
    return new Response('abc', { status: 206, headers: { 'Content-Type': 'audio/mp4', 'Content-Range': 'bytes 0-2/10' } });
  };
  const catalog = await handler({ method: 'GET', headers: { range: 'bytes=0-2' },
    url: '/api/stream?id=' + catalogId + '&itag=140&title=Numb&artist=Linkin%20Park&dur=188' });
  assert.equal(catalog.status, 206);
  assert.deepEqual(opened, [catalogId, numbAlbum, 'same-song']);

  opened.length = 0;
  globalThis.fetch = async input => {
    const url = new URL(input);
    if (url.pathname.startsWith('/api/v1/videos/')) {
      const id = url.pathname.split('/').at(-1);
      opened.push(id);
      if (['lYBUbBu4W08', 'tYvFa2ARD24'].includes(id)) return new Response(null, { status: 502 });
      return Response.json({ videoId: id, adaptiveFormats: [{ itag: 140, mimeType: 'audio/mp4', url: '/videoplayback' }] });
    }
    return new Response('abc', { status: 206, headers: { 'Content-Type': 'audio/mp4', 'Content-Range': 'bytes 0-2/10' } });
  };
  for (const [album, official] of [['lYBUbBu4W08', 'dQw4w9WgXcQ'], ['tYvFa2ARD24', 'OPf0YbXqDm0']]) {
    opened.length = 0;
    const result = await handler({ method: 'GET', headers: { range: 'bytes=0-2' },
      url: `/api/stream?id=${album}&itag=140&audio=1` });
    assert.equal(result.status, 206);
    assert.deepEqual(opened, [album, official]);
  }
} finally {
  if (savedRelays === undefined) delete process.env.INVIDIOUS_INSTANCES;
  else process.env.INVIDIOUS_INSTANCES = savedRelays;
  globalThis.fetch = originalFetch;
}
const fragments = await handler({ method: 'GET', headers: { range: 'bytes=0-2' },
  url: '/api/stream?id=OMj8x1m5lyw&backup=1&r=1797082676519' });
assert.equal(fragments.status, 307);
assert.equal(fragments.headers.get('location'), 'https://api.audius.co/v1/tracks/V66vyPP/stream?app_name=FreeSong');
assert.equal(fragments.headers.get('cache-control'), 'no-store');
const overkill = await handler({ method: 'GET', headers: { range: 'bytes=100-120' },
  url: '/api/stream?id=audius%3A6kPrmyl&backup=1&r=1797082676519' });
assert.equal(overkill.status, 307);
assert.equal(overkill.headers.get('location'), 'https://api.audius.co/v1/tracks/6kPrmyl/stream?app_name=FreeSong&r=1797082676519');
assert.equal(overkill.headers.get('cache-control'), 'no-store');
console.log('STREAM RANGES OK: rangos de Safari, 416, cambio de relay, créditos y grabación verificada');

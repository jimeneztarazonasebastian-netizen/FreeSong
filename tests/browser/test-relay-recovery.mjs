// Regresión observada en el informe real: el mismo URL roto no es un respaldo.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';
const port = 5234, base = `http://127.0.0.1:${port}`, relay = 'https://yt.chocolatemoo53.com';
const primaryRelay = 'https://eu.yt.chocolatemoo53.com';
const track = { id: 'recovery-1', title: 'Cancion original', artist: 'Artista y Grupo', duration: 20 };
const slow = { id: 'slow-region', title: 'Región lenta', artist: 'Grupo', duration: 20 };
const rick = { id: 'lYBUbBu4W08', title: 'Never Gonna Give You Up', artist: 'Rick Astley', duration: 214 };
const official = 'dQw4w9WgXcQ';
const intermittent = { id: 'bfl76Sr-Rsk', title: 'Stereo Love', artist: 'Edward Maya', duration: 322 };
let relayAttempts = 0;
const peligrosa = { id: '3Z8vF0Ppwa4', title: 'Peligrosa', artist: 'FloyyMenor', duration: 135 };
const peligrosaAlbum = 'o_ROEXRusYA';
const wav = Buffer.alloc(44 + 20 * 8000 * 2);
wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(16000, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
wav.write('data', 36); wav.writeUInt32LE(wav.length - 44, 40);
for (let i = 44; i < wav.length; i += 2) wav.writeInt16LE(Math.round(Math.sin(i / 8000 * 440 * Math.PI) * 1500), i);
const server = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
let browser;
try {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(base)).ok) break; } catch {} await delay(100); }
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const context = await browser.newContext({ serviceWorkers: 'block', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148' });
  const page = await context.newPage();
  let failed = false, aliasRequested = false, checkedPrimaryAudio = false;
  const aliasSearches = [];
  const invalidAliasRequests = [];
  const peligrosaAttempts = [];
  const audiusAttempts = [];
  const audiusResults = { data: [
    { id: '6kPrmyl', title: 'Overkill', user: { name: 'Rubberband$' }, is_streamable: true, duration: 291 },
    { id: 'def456', title: 'Overkill', user: { name: 'Otro artista' }, is_streamable: true }
  ] };
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const json = (route, value, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(value) });
  const audio = route => route.fulfill({ contentType: 'audio/wav', headers: { 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*' }, body: wav });
  let catalogAvailable = false;
  await page.route('**/*', (route, request) => {
    const url = new URL(request.url());
    if (url.origin === base) {
      if (url.pathname === '/api/search') {
        if (url.searchParams.get('type') === 'audius' && url.searchParams.get('q') === 'Overkill Rubberband$') {
          audiusAttempts.push('backup-search');
          return json(route, audiusResults);
        }
        if (url.searchParams.get('q') === 'Rick Astley') return json(route, { items: [rick] });
        if (url.searchParams.get('q') === 'Stereo Love') return json(route, { items: [intermittent] });
        if (url.searchParams.get('q') === 'reintento' && !catalogAvailable) return json(route, { items: [], error: 'upstream' }, 503);
        const selected = url.searchParams.get('q') === 'Peligrosa' ? peligrosa :
          url.searchParams.get('q') === 'lenta' ? slow : track;
        return json(route, { tracks: [selected], items: [selected] });
      }
      if (url.pathname === '/api/relay-info') return json(route, {
        instances: [primaryRelay, relay],
        recordingAlternates: { [peligrosa.id]: peligrosaAlbum, [track.id]: 'invalid-alt', [rick.id]: official }
      });
      if (url.pathname === '/api/stream') {
        if (url.searchParams.get('id') === 'audius:6kPrmyl') {
          audiusAttempts.push('retry-' + url.searchParams.get('backup'));
          return audio(route);
        }
        if (url.searchParams.get('id') === peligrosa.id) peligrosaAttempts.push('proxy-original');
        return failed ? json(route, { error: 'unavailable' }, 502) : audio(route);
      }
      if (url.pathname.startsWith('/api/')) return json(route, { tracks: [], shelves: [], queries: [] });
      return route.continue();
    }
    if (url.origin === 'https://api.audius.co') {
      if (url.pathname === '/v1/tracks/search' && url.searchParams.get('query') === 'Overkill Rubberband$') {
        audiusAttempts.push('direct-search');
        return json(route, {}, 503);
      }
      if (url.pathname === '/v1/tracks/6kPrmyl/stream') {
        audiusAttempts.push('direct-stream');
        return json(route, {}, 502);
      }
      return json(route, { data: [] });
    }
    if (url.origin === primaryRelay || url.origin === relay) {
      if (url.pathname === '/api/v1/search') {
        if (url.searchParams.get('q')?.startsWith('Stereo Love')) return json(route, []);
        if (url.searchParams.get('q')?.startsWith('Peligrosa ')) {
          peligrosaAttempts.push('generic-search');
          return json(route, []);
        }
        aliasSearches.push(url.origin);
        const alias = { title: track.title, author: track.artist, lengthSeconds: 20 };
        if (url.origin === primaryRelay) {
          return json(route, [
            { ...alias, videoId: 'invalid-remix', title: `${track.title} (Remix)` },
            { ...alias, videoId: 'invalid-artist', author: 'Otra persona' },
            { ...alias, videoId: 'invalid-substring', author: 'Art' }
          ]);
        }
        return json(route, [{ ...alias, author: 'Artista & Grupo', videoId: 'recovery-alias' }]);
      }
      if (url.pathname.startsWith('/api/v1/videos/')) {
        const id = url.pathname.split('/').at(-1);
        if (id === intermittent.id && ++relayAttempts <= 4) return json(route, {}, 502);
        if (id === rick.id) return json(route, {}, 502);
        if (id === slow.id && url.origin === primaryRelay) return;
        if (id === peligrosa.id) {
          peligrosaAttempts.push('relay-original');
          return json(route, { adaptiveFormats: [] });
        }
        if (id === peligrosaAlbum) peligrosaAttempts.push('relay-album');
        if (id.startsWith('invalid-')) invalidAliasRequests.push(id);
        const formats = [{ itag: '140', mimeType: 'audio/mp4', url: `${url.origin}/audio/${id}.m4a` }];
        if (url.origin === primaryRelay && id === track.id) {
          formats.push({ itag: '139', mimeType: 'audio/mp4', url: `${url.origin}/audio/${id}-aac48.m4a` });
        }
        return json(route, { adaptiveFormats: formats });
      }
      if (url.pathname === `/audio/${peligrosaAlbum}.m4a` || url.pathname === `/audio/${official}.m4a`) return audio(route);
      if ([slow.id, intermittent.id].some(id => url.pathname === `/audio/${id}.m4a`)) return audio(route);
      if (url.origin === primaryRelay && url.pathname.startsWith('/audio/')) {
        if (url.pathname.endsWith('-aac48.m4a') && !failed) return audio(route);
        checkedPrimaryAudio ||= request.headers().range === 'bytes=0-31';
        return route.fulfill({ status: 200, contentType: 'text/html', body: '<html>blocked</html>' });
      }
      if (url.pathname.includes('recovery-alias.m4a')) { aliasRequested = true; return audio(route); }
      if (url.pathname.startsWith('/audio/')) return failed ? route.fulfill({ status: 403, contentType: 'text/html', body: '<html>blocked</html>' }) : audio(route);
    }
    return route.abort();
  });
  await page.goto(base, { waitUntil: 'load' });
  await page.locator('[data-nav="search"]').first().click();
  await page.locator('#searchInput').fill('recuperacion');
  await page.locator('#searchResultsList [data-search-idx]').first().click();
  await page.waitForFunction(() => Array.from(document.querySelectorAll('audio')).some(a => !a.paused && a.currentTime > 1.5 && a.src.includes('/audio/recovery-1-aac48.m4a')));
  assert.equal(checkedPrimaryAudio, true, 'Los metadatos válidos no bastan si el relay no entrega audio');
  failed = true;
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
    const deck = Array.from(document.querySelectorAll('audio')).find(a => !a.paused && a.currentTime > 0.5);
    const src = deck.src;
    const position = deck.currentTime;
    const clock = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'currentTime');
    const ready = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'readyState');
    Object.defineProperties(deck, {
      currentTime: { configurable: true, get() { return this.src === src ? position : clock.get.call(this); }, set: clock.set },
      readyState: { configurable: true, get() { return this.src === src ? 2 : ready.get.call(this); } }
    });
    deck.dispatchEvent(new Event('waiting'));
  });
  await page.waitForFunction(() => Array.from(document.querySelectorAll('audio')).some(a => !a.paused && a.currentTime > 0.5 && a.src.includes('recovery-alias.m4a')), null, { timeout: 22000 });
  assert.equal(aliasRequested, true);
  assert.deepEqual([...new Set(aliasSearches)], [primaryRelay, relay], 'Un relay con versiones ajenas no impide buscar en el segundo');
  assert.deepEqual(invalidAliasRequests, [], 'Solo se prueba audio de una grabación que coincide');
  const report = await page.evaluate(() => window.FreeSongDiag.report());
  assert.ok(report.events.some(event => event.name === 'relay-alt' && event.data.videoId === 'recovery-alias'));
  assert.ok(report.events.some(event => event.name === 'stream-fail' && event.data.reason === 'stalled' && event.data.bg));
  await page.evaluate(() => {
    delete document.hidden;
    delete document.visibilityState;
    document.dispatchEvent(new Event('visibilitychange'));
  });

  await page.locator('#searchInput').fill('Peligrosa');
  await page.evaluate(() => {
    document.getElementById('searchResultsList').addEventListener('click', () => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
    }, { once: true, capture: true });
  });
  await page.locator('#searchResultsList').getByText('Peligrosa', { exact: true }).click();
  await page.waitForFunction((id) => Array.from(document.querySelectorAll('audio')).some(audio =>
    !audio.paused && audio.currentTime > 0.5 && audio.currentSrc.endsWith(`/audio/${id}.m4a`)), peligrosaAlbum, { timeout: 22000 });
  const albumAttempt = peligrosaAttempts.indexOf('relay-album');
  assert.ok(albumAttempt > 0, 'El relay del navegador debe probar el audio del álbum');
  assert.ok(peligrosaAttempts.indexOf('relay-original') >= 0 && peligrosaAttempts.indexOf('relay-original') < albumAttempt);
  assert.ok(peligrosaAttempts.indexOf('proxy-original') >= 0 && peligrosaAttempts.indexOf('proxy-original') < albumAttempt);
  assert.ok(!peligrosaAttempts.includes('generic-search'), 'Un respaldo verificado debe evitar la búsqueda genérica');
  const playback = await page.evaluate(() => window.FreeSongDiag.report().playback);
  assert.equal(playback.track?.id, peligrosa.id, 'Mantiene la pista original en la cola y en la interfaz');
  assert.equal(playback.ytMode, false);
  await page.evaluate(() => {
    delete document.hidden;
    delete document.visibilityState;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.locator('#searchInput').fill('Overkill Rubberband$');
  await page.locator('#searchResultsList [data-search-idx="0"] [data-vid="audius:6kPrmyl"]').waitFor();
  assert.equal(await page.locator('#searchResultsList [data-vid="audius:def456"]').count(), 0);
  await page.evaluate(() => {
    document.getElementById('searchResultsList').addEventListener('click', () => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
    }, { once: true });
  });
  await page.locator('#searchResultsList [data-search-idx="0"]').click();
  await page.waitForFunction(() => Array.from(document.querySelectorAll('audio')).some(a =>
    !a.paused && a.dataset.trackId === 'audius:6kPrmyl' && a.currentTime > 1.5), null, { timeout: 8000 });
  assert.deepEqual(audiusAttempts, ['direct-search', 'backup-search', 'direct-stream', 'retry-1']);
  assert.ok(await page.evaluate(() => document.hidden && window.FreeSongDiag.report().playback.track?.id === 'audius:6kPrmyl'));
  // Una pausa del usuario durante el segundo intento cancela la recuperación.
  await page.evaluate(() => {
    delete document.hidden;
    delete document.visibilityState;
    document.dispatchEvent(new Event('visibilitychange'));
    const deck = document.querySelector('[data-track-id="audius:6kPrmyl"]');
    deck.dispatchEvent(new Event('error'));
    document.getElementById('miniPlayBtn').click();
  });
  await delay(1000);
  assert.ok(!audiusAttempts.includes('retry-2'));
  assert.equal(await page.evaluate(() => window.FreeSongDiag.report().playback.isPlaying), false);
  await page.locator('#searchInput').fill('Rick Astley');
  await page.locator('#searchResultsList [data-vid="lYBUbBu4W08"]').waitFor();
  await page.locator('#searchResultsList [data-search-idx="0"]').click();
  await page.waitForFunction(({ id, official }) => Array.from(document.querySelectorAll('audio')).some(a =>
    a.dataset.trackId === id && !a.paused && a.currentTime > 0.5 && a.src.endsWith('/audio/' + official + '.m4a')),
    { id: rick.id, official }, { timeout: 11000 });
  await page.locator('#searchInput').fill('reintento');
  await page.getByRole('button', { name: 'Reintentar búsqueda' }).waitFor();
  catalogAvailable = true;
  await page.getByRole('button', { name: 'Reintentar búsqueda' }).click();
  await page.locator('#searchResultsList [data-vid="recovery-1"]').waitFor();
  await page.locator('#searchInput').fill('lenta');
  await page.locator('#searchResultsList').getByText(slow.title, { exact: true }).click();
  await page.waitForFunction(id => Array.from(document.querySelectorAll('audio')).some(a =>
    !a.paused && a.currentTime > 0.25 && a.src.endsWith('/audio/' + id + '.m4a')), slow.id, { timeout: 4200 });
  // Dos rondas de 502 en ambas regiones. El usuario pulsa una sola vez y bloquea.
  await page.locator('#searchInput').fill('Stereo Love');
  await page.locator('#searchResultsList [data-vid="bfl76Sr-Rsk"]').waitFor();
  await page.evaluate(() => {
    document.getElementById('searchResultsList').addEventListener('click', () => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
    }, { once: true });
  });
  await page.locator('#searchResultsList [data-search-idx="0"]').click();
  await page.waitForFunction(id => document.hidden && Array.from(document.querySelectorAll('audio')).some(a =>
    a.dataset.trackId === id && !a.paused && a.currentTime > 0.5 && a.src.endsWith('/audio/' + id + '.m4a')),
    intermittent.id, { timeout: 9500 });
  assert.equal(relayAttempts, 5);
  assert.equal(await page.evaluate(() => window.FreeSongDiag.report().events.filter(e => e.name === 'relay-start-retry').length), 1);
  assert.deepEqual(errors, []);
  console.log('RECUPERACIÓN RELAY OK: AAC alternativo, búsqueda por grabación y versión de álbum verificada');
} finally { await browser?.close(); server.kill(); }

// Prueba manual contra producción. Requiere Chrome y usa streaming real.
// node tests/production/playback.mjs [título ...]
// Cada línea JSON representa un intento de usuario, sin reiniciar la pista.
import { chromium } from 'playwright-core';

const sample = [
  ['Stereo Love (Remastered Version)', 'Edward Maya'],
  ['Fanática Sensual', 'Plan B'],
  ['Despacito', 'Luis Fonsi'],
  ['Shape of You', 'Ed Sheeran'],
  ['Never Gonna Give You Up', 'Rick Astley'],
  ['Blinding Lights', 'The Weeknd'],
  ['Without Me', 'Eminem'],
  ['Counting Stars', 'OneRepublic'],
  ['Uptown Funk', 'Mark Ronson'],
  ['Roar', 'Katy Perry'],
  ['Numb', 'Linkin Park'],
  ['Bohemian Rhapsody', 'Queen'],
  ['Smells Like Teen Spirit', 'Nirvana'],
  ['Waka Waka (This Time for Africa)', 'Shakira'],
  ['Mi Gente', 'J Balvin'],
  ['DÁKITI', 'Bad Bunny'],
  ['Bangarang', 'Skrillex'],
  ['Blank Space', 'Taylor Swift'],
  ['Xsetra - Fragments', 'Xsetra'],
  ['Overkill', 'Rubberband$']
];
const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim();
const requested = process.argv.slice(2).map(normalize);
const selected = requested.length ? [...sample, ['Peligrosa', 'FloyyMenor']]
  .filter(([title]) => requested.includes(normalize(title))) : sample;
if (!selected.length) throw new Error('Ningún título corresponde a la muestra');

async function measure(browser, title, artist) {
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Version/18.7 Mobile/15E148 Safari/604.1',
    viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, acceptDownloads: false
  });
  const page = await context.newPage();
  const result = { title, artist, ok: false };
  const errors = {};
  page.on('response', response => {
    if (response.status() < 400) return;
    const url = new URL(response.url());
    const key = (url.hostname === 'freesong-pied.vercel.app' ? url.pathname : 'external') + ' ' + response.status();
    errors[key] = (errors[key] || 0) + 1;
  });
  let phase = 'open';
  try {
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
    await page.goto('https://freesong-pied.vercel.app/', { waitUntil: 'domcontentloaded' });
    result.version = await page.evaluate(() => window.FreeSongDiag.report().version);
    await page.locator('[data-nav="search"]').first().click();
    phase = 'search';
    const input = page.locator('#searchInput');
    await input.fill(title + ' ' + artist);
    const searchStart = Date.now();
    await input.press('Enter');
    const rows = page.locator('#searchResultsList [data-search-idx]');
    await rows.first().waitFor({ timeout: 20000 });
    const list = await rows.evaluateAll(nodes => nodes.map(row => ({
      id: row.querySelector('[data-vid]').dataset.vid,
      title: row.querySelector('p').textContent,
      artist: row.querySelector('[data-artist]').dataset.artist
    })));
    result.searchMs = Date.now() - searchStart;
    const key = normalize(title.replace(/\s*\(.+?\)/g, '').replace(/^Xsetra - /, ''));
    const idx = list.findIndex(row => normalize(row.title).includes(key) &&
      normalize(row.artist).includes(normalize(artist)) &&
      !/\b(cover|karaoke|live|remix|sped up|slowed|instrumental|en vivo)\b/i.test(row.title));
    if (idx < 0) throw new Error('no_match');
    result.rank = idx + 1;
    result.chosen = list[idx].id;
    phase = 'play';
    await page.evaluate(() => {
      const warning = document.getElementById('streamFallback');
      window.sawUnavailable = false;
      new MutationObserver(() => {
        if (!warning.classList.contains('hidden')) window.sawUnavailable = true;
      }).observe(warning, { attributes: true, attributeFilter: ['class'] });
    });
    const start = Date.now();
    await rows.nth(idx).locator('button:has(use[href="#i-play"])').tap({ timeout: 5000 });
    const advance = (seconds, timeout) => page.waitForFunction(({ id, seconds }) => {
      const p = window.FreeSongDiag.report().playback;
      return p.track?.id === id && p.isPlaying && [...document.querySelectorAll('audio')].some(a =>
        a.dataset.trackId === id && !a.paused && !a.seeking && a.currentTime >= seconds);
    }, { id: result.chosen, seconds }, { timeout, polling: 120 });
    await advance(0.2, 30000);
    result.playMs = Date.now() - start;
    phase = 'advance';
    await advance(4, 12000);
    phase = 'unavailable';
    if (await page.evaluate(() => window.sawUnavailable)) throw new Error('unavailable');
    result.ok = true;
  } catch (error) {
    result.phase = phase;
    result.code = error.name === 'TimeoutError' ? 'timeout' : error.message === 'no_match' ? 'no_match' : error.name;
  } finally {
    result.events = await page.evaluate(() => window.FreeSongDiag?.report().events
      .filter(e => ['audio-start', 'audius-retry', 'relay-alt', 'relay-start-retry', 'stream-fail'].includes(e.name))
      .map(e => e.name)).catch(() => []);
    result.httpErrors = errors;
    await context.close();
  }
  return result;
}

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
try {
  for (const [title, artist] of selected) {
    const row = await measure(browser, title, artist);
    console.log(JSON.stringify(row));
    if (!row.ok) process.exitCode = 1;
  }
} finally {
  await browser.close();
}

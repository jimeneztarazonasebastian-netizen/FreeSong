import assert from 'node:assert/strict';
import search from '../../api/search.js';

const id = 'u-IcadiJCrE';
const song = {
  musicResponsiveListItemRenderer: {
    flexColumns: [
      { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [
        { text: 'Numb', navigationEndpoint: { watchEndpoint: { videoId: id } } }
      ] } } },
      { musicResponsiveListItemFlexColumnRenderer: { text: { runs: [{ text: 'Linkin Park • Meteora • 3:08' }] } } }
    ]
  }
};
const shelf = { musicShelfRenderer: { contents: [song] } };
const response = { contents: { tabbedSearchResultsRenderer: { tabs: [
  { tabRenderer: { content: { sectionListRenderer: { contents: [shelf] } } } }
] } } };

const originalFetch = globalThis.fetch;
const queries = [];
try {
  globalThis.fetch = async (input, options) => {
    assert.equal(new URL(input).origin, 'https://music.youtube.com');
    const { query } = JSON.parse(options.body);
    queries.push(query);
    if (query === 'numb linkin park') return Response.json(response);
    assert.equal(query, 'Numb de Linkin Park');
    return new Response(null, { status: 503 });
  };
  const result = await search({ url: '/api/search?q=Numb%20de%20Linkin%20Park&type=songs' });
  assert.equal(result.status, 200);
  const body = await result.json();
  assert.deepEqual(body.tracks, body.items);
  assert.equal(body.items[0].id, id);
  assert.equal(body.items[0].album, 'Meteora');
  assert.equal(queries.filter(query => query === 'numb linkin park').length, 1);

  const overkill = { id: '6kPrmyl', title: 'Overkill', user: { name: 'Rubberband$', private: 'omit' },
    duration: 291, is_streamable: true, is_stream_gated: false, access: { stream: true } };
  globalThis.fetch = async input => {
    const url = new URL(input);
    assert.equal(url.origin + url.pathname, 'https://api.audius.co/v1/tracks/search');
    assert.equal(url.searchParams.get('query'), 'Overkill Rubberband$');
    return Response.json({ data: [overkill, { ...overkill, is_stream_gated: true },
      { ...overkill, access: { stream: false } }, { ...overkill, id: 'bad/id' }, { ...overkill, is_streamable: false }] });
  };
  const request = { url: '/api/search?type=audius&q=Overkill+Rubberband%24' };
  const hits = await search(request);
  assert.equal(hits.status, 200);
  const { data } = await hits.json();
  assert.deepEqual(data.map(t => t.id), ['6kPrmyl']);
  assert.deepEqual(data[0].user, { name: 'Rubberband$' });
  globalThis.fetch = async () => new Response(null, { status: 503 });
  const failed = await search(request);
  assert.equal(failed.status, 502);
  assert.match(failed.headers.get('cache-control'), /no-store/);
} finally {
  globalThis.fetch = originalFetch;
}
console.log('BÚSQUEDA OK: un fallo de la consulta principal conserva el resultado alternativo');

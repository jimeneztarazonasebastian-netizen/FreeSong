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
} finally {
  globalThis.fetch = originalFetch;
}
console.log('BÚSQUEDA OK: un fallo de la consulta principal conserva el resultado alternativo');

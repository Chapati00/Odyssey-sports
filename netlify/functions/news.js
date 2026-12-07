// Fetches the latest headlines from ESPN's public news feeds (unofficial, no key).
const BASE = 'https://site.api.espn.com/apis/site/v2/sports/';
const FEEDS = [
  ['football/nfl', 'NFL'], ['football/college-football', 'College Football'], ['basketball/nba', 'NBA'],
  ['hockey/nhl', 'NHL'], ['baseball/mlb', 'MLB'], ['soccer/usa.1', 'MLS'], ['soccer/eng.1', 'Premier League']
];
let cache = { t: 0, body: null };
const resp = (body) => ({
  statusCode: 200,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60, s-maxage=120' },
  body: JSON.stringify(body)
});
exports.handler = async () => {
  const now = Date.now();
  if (cache.body && now - cache.t < 110000) return resp(cache.body);
  const lists = await Promise.all(FEEDS.map(async ([path, lg]) => {
    try {
      const r = await fetch(BASE + path + '/news?limit=10', { headers: { accept: 'application/json' } });
      if (!r.ok) return [];
      const d = await r.json();
      return (d.articles || []).map((a) => ({
        headline: a.headline, description: a.description || '', published: a.published,
        link: a.links && a.links.web && a.links.web.href, lg
      }));
    } catch (e) { return []; }
  }));
  cache = { t: now, body: { updated: now, items: [].concat(...lists) } };
  return resp(cache.body);
};

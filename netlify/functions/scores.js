// Fetches live scores (and DraftKings money lines when ESPN includes them) from ESPN's public scoreboard.
// ESPN does not publish an official API. These are the same web addresses ESPN's own site uses,
// so they can change or stop working without notice. No API key is needed.
const BASE = 'https://site.api.espn.com/apis/site/v2/sports/';
const LEAGUES = {
  'NFL': [['football/nfl', '']],
  'College Football': [['football/college-football', '']],
  'NBA': [['basketball/nba', '']],
  'NHL': [['hockey/nhl', '']],
  'MLB': [['baseball/mlb', '']],
  'Soccer': [['soccer/eng.1', 'Premier League'], ['soccer/esp.1', 'La Liga'], ['soccer/usa.1', 'MLS']],
  'College Basketball': [['basketball/mens-college-basketball', 'Men'], ['basketball/womens-college-basketball', 'Women']]
};
let cache = { t: 0, body: null };

const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
async function getJson(url) {
  try {
    const r = await fetch(url, { headers: { accept: 'application/json' } });
    return r.ok ? await r.json() : null;
  } catch (e) { return null; }
}
async function board(path) {
  const now = Date.now();
  const range = ymd(new Date(now - 86400000)) + '-' + ymd(new Date(now + 3 * 86400000));
  const extra = path.includes('college-football') ? '&groups=80&limit=300' : '&limit=300';
  return (await getJson(BASE + path + '/scoreboard?dates=' + range + extra)) ||
         (await getJson(BASE + path + '/scoreboard')) || { events: [] };
}
function norm(ev, lg) {
  const c = (ev.competitions || [])[0];
  if (!c || !c.competitors) return null;
  const h = c.competitors.find((x) => x.homeAway === 'home');
  const a = c.competitors.find((x) => x.homeAway === 'away');
  if (!h || !a) return null;
  const t = ((ev.status || c.status || {}).type) || {};
  const st = t.state === 'in' ? 'L' : t.state === 'post' ? 'F' : 'U';
  const o = (c.odds && c.odds[0] && c.odds[0].moneyline) || {};
  const ml = (s) => (o[s] && o[s].close && o[s].close.odds) || '';
  return {
    away: a.team.displayName, home: h.team.displayName,
    as: Number(a.score) || 0, hs: Number(h.score) || 0,
    st, start: ev.date, lg, d: st === 'L' ? (t.shortDetail || '') : '',
    mla: ml('away'), mlh: ml('home')
  };
}
function resp(body) {
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60, s-maxage=120' },
    body: JSON.stringify(body)
  };
}
exports.handler = async () => {
  const now = Date.now();
  // Reuse the last answer for about two minutes so many visitors share one set of requests.
  if (cache.body && now - cache.t < 110000) return resp(cache.body);
  const out = {};
  await Promise.all(Object.entries(LEAGUES).map(async ([tab, list]) => {
    out[tab] = [];
    await Promise.all(list.map(async ([path, lg]) => {
      const data = await board(path);
      (data.events || []).forEach((ev) => { const g = norm(ev, lg); if (g) out[tab].push(g); });
    }));
  }));
  cache = { t: now, body: { updated: now, sports: out } };
  return resp(cache.body);
};

// Looks up team badges and player photos on TheSportsDB (thesportsdb.com).
//   /.netlify/functions/sportsdb?team=Dallas%20Cowboys
//   /.netlify/functions/sportsdb?player=Fraser%20Minten
// TheSportsDB's free public key is 123 (no signup). It allows about 30 requests a minute.
// To use your own paid key instead, set THESPORTSDB_KEY in Netlify's environment variables.
// TheSportsDB asks for credit: the app shows "Data and images from TheSportsDB".
const KEY = process.env.THESPORTSDB_KEY || '123';
const BASE = 'https://www.thesportsdb.com/api/v1/json/' + KEY + '/';
const cache = new Map(); // answers are kept for 30 minutes so we stay under the rate limit
const TTL = 30 * 60 * 1000;
const out = (code, body) => ({
  statusCode: code,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=1800, s-maxage=3600' },
  body: JSON.stringify(body)
});
const clip = (s) => String(s || '').replace(/\s+/g, ' ').slice(0, 400);
exports.handler = async (event) => {
  const p = (event && event.queryStringParameters) || {};
  const kind = p.team ? 'team' : p.player ? 'player' : '';
  const name = String(p.team || p.player || '').slice(0, 80).trim();
  if (!kind || !name) return out(400, { error: 'Use ?team=name or ?player=name' });
  const ck = kind + '|' + name.toLowerCase();
  const hit = cache.get(ck);
  if (hit && Date.now() - hit.t < TTL) return out(200, hit.body);
  try {
    const url = BASE + (kind === 'team' ? 'searchteams.php?t=' : 'searchplayers.php?p=') + encodeURIComponent(name);
    const r = await fetch(url, { headers: { accept: 'application/json' } });
    if (!r.ok) return out(502, { items: [] });
    const d = await r.json();
    const list = (kind === 'team' ? d.teams : d.player) || [];
    const items = list.slice(0, 5).map((x) => kind === 'team'
      ? { name: x.strTeam, badge: x.strTeamBadge, sport: x.strSport, league: x.strLeague, stadium: x.strStadium, location: x.strLocation, founded: x.intFormedYear, desc: clip(x.strDescriptionEN) }
      : { name: x.strPlayer, team: x.strTeam, sport: x.strSport, position: x.strPosition, thumb: x.strThumb || x.strCutout, nationality: x.strNationality, born: x.dateBorn, desc: clip(x.strDescriptionEN) });
    const body = { items };
    cache.set(ck, { t: Date.now(), body });
    return out(200, body);
  } catch (e) {
    return out(502, { items: [] });
  }
};

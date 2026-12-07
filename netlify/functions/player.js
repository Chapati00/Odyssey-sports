// Looks up any player on ESPN's public data (unofficial, no key).
//   /.netlify/functions/player?q=mahomes                       -> players matching a name
//   /.netlify/functions/player?sport=football&league=nfl&id=1  -> one player's profile
const SEARCH = 'https://site.web.api.espn.com/apis/common/v3/search';
const ATH = 'https://site.web.api.espn.com/apis/common/v3/sports/';
const SAFE = /^[A-Za-z0-9.\-]+$/;
const out = (code, body, ttl) => ({
  statusCode: code,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300, s-maxage=' + (ttl || 600) },
  body: JSON.stringify(body)
});
exports.handler = async (event) => {
  const p = (event && event.queryStringParameters) || {};
  try {
    if (p.q) {
      const r = await fetch(SEARCH + '?region=us&lang=en&limit=10&mode=prefix&query=' + encodeURIComponent(p.q));
      if (!r.ok) return out(502, { items: [] }, 30);
      const d = await r.json();
      const items = (d.items || []).filter((x) => x.type === 'player').map((x) => ({
        id: x.id, type: 'player', displayName: x.displayName, sport: x.sport,
        defaultLeagueSlug: x.defaultLeagueSlug || x.league
      }));
      return out(200, { items });
    }
    if (p.sport && p.league && p.id && SAFE.test(p.sport) && SAFE.test(p.league) && SAFE.test(p.id)) {
      const r = await fetch(ATH + p.sport + '/' + p.league + '/athletes/' + p.id);
      if (!r.ok) return out(502, {}, 30);
      const a = (await r.json()).athlete || {};
      const link = (a.links || []).find((l) => l.rel && l.rel.indexOf('playercard') > -1);
      return out(200, { athlete: {
        id: a.id, displayName: a.displayName,
        position: a.position && { displayName: a.position.displayName, abbreviation: a.position.abbreviation },
        team: a.team && { displayName: a.team.displayName },
        headshot: a.headshot && { href: a.headshot.href },
        displayJersey: a.displayJersey, age: a.age, displayHeight: a.displayHeight, displayWeight: a.displayWeight,
        displayExperience: a.displayExperience, displayDraft: a.displayDraft, displayBirthPlace: a.displayBirthPlace,
        status: a.status && { name: a.status.name },
        statsSummary: a.statsSummary && { displayName: a.statsSummary.displayName,
          statistics: (a.statsSummary.statistics || []).map((s) => ({ displayName: s.displayName, displayValue: s.displayValue })) },
        links: link ? [{ rel: ['playercard'], href: link.href }] : []
      } });
    }
    return out(400, { error: 'Use ?q=name or ?sport=&league=&id=' }, 30);
  } catch (e) {
    return out(502, {}, 30);
  }
};

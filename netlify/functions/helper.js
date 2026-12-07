// AI helper for the website chat box. It calls the Claude API from the server so your key stays secret.
// Setup (Netlify > your site's settings > Environment variables):
//   ANTHROPIC_API_KEY   your key from console.anthropic.com   (required)
//   ANTHROPIC_MODEL     the model to use; check Anthropic's docs for current names (optional, default below)
// Every question costs money on your Anthropic account, so set a monthly spend limit there.
const SYSTEM = "You are Sporto, a friendly assistant on the Odyssey Sports website. Odyssey Sports is a free web app that shows scores, news, player stats, team divisions and conferences, and a search for teams and players, covering the NFL, college sports (football scores, basketball once the season starts, and a list of every NCAA sport), the NBA, NHL, MLB, tennis, soccer (Premier League, La Liga, MLS), MMA, and cricket, plus a list of every Olympic sport and a pickleball guide. Olympics and pickleball are reference tabs with no live scores. How it works: tabs along the top (News, Stats, Divisions, and one per sport); a magnifying-glass button opens search for teams and players; a refresh button reloads; a Share button copies the link. The version of the app opened from this page shows a snapshot of scores that is refreshed on request. The self-hosted version can refresh live scores, DraftKings money lines that ESPN shows, and news from ESPN every 2 minutes. This website also has short guide videos about putting the site online and building a live scores API. There is a separate app called Odyssey Fantasy for private fantasy leagues with friends. Rules: Keep answers short and plain, 1 to 4 sentences unless the person asks for more. You cannot see live scores, injuries, or odds, so for anything current, tell the person to check the app. Never tell anyone to place a bet. You may explain what betting terms like money line mean in neutral terms. If you are not sure, say so instead of guessing. Do not claim features that are not listed here. Be friendly and use no emojis.";
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';
const LANGS = { en: 'English', es: 'Spanish', fr: 'French', pt: 'Portuguese', de: 'German', zh: 'Chinese (Simplified)', ja: 'Japanese' };
const hits = new Map(); // simple per-visitor limit: 8 questions a minute (resets when the function restarts)

function json(code, body) {
  return { statusCode: code, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Use POST' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return json(500, { error: 'Missing ANTHROPIC_API_KEY' });
  const ip = (event.headers && (event.headers['x-nf-client-connection-ip'] || event.headers['x-forwarded-for'])) || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 8) return json(429, { error: 'Too many requests' });
  recent.push(now); hits.set(ip, recent);
  let msgs, lang = 'en', context = '';
  try { const body = JSON.parse(event.body || '{}'); msgs = body.messages; if (LANGS[body.lang]) lang = body.lang; if (typeof body.context === 'string') context = body.context.slice(0, 3200); } catch (e) { return json(400, { error: 'Bad JSON' }); }
  if (!Array.isArray(msgs) || !msgs.length) return json(400, { error: 'No messages' });
  msgs = msgs.slice(-8).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 600) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json(400, { error: 'Last message must be from the user' });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 400, system: SYSTEM + ' The visitor is reading the site in ' + LANGS[lang] + '. Reply in that language unless they write in a different language.' + context, messages: msgs })
    });
    if (!r.ok) return json(502, { error: 'Upstream error' });
    const d = await r.json();
    const reply = (d.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('').trim();
    return json(200, { reply: reply || 'Sorry, I do not have an answer for that.' });
  } catch (e) {
    return json(502, { error: 'Upstream error' });
  }
};

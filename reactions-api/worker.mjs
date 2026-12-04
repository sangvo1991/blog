const choices = ['like', 'love', 'insightful'];
const postPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const visitorPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const dailyIpLimitPerPost = 10;

function json(data, status = 200, cors = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin', ...cors },
  });
}

async function countsFor(db, post) {
  const rows = await db.prepare('SELECT choice, COUNT(*) AS total FROM votes WHERE post = ? GROUP BY choice').bind(post).all();
  const counts = Object.fromEntries(choices.map((choice) => [choice, 0]));
  for (const row of rows.results) {
    if (choices.includes(row.choice)) counts[row.choice] = Number(row.total);
  }
  return counts;
}

async function hashIp(ip, day, secret) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const hash = await crypto.subtle.sign('HMAC', key, encoder.encode(`${day}:${ip}`));
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const allowedOrigins = (env.ALLOWED_ORIGINS || 'https://sangvo1991.github.io').split(',').map((value) => value.trim());
    const cors = allowedOrigins.includes(origin) ? {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    } : {};

    if (request.method === 'OPTIONS') return new Response(null, { status: cors['Access-Control-Allow-Origin'] ? 204 : 403, headers: cors });
    const match = new URL(request.url).pathname.match(/^\/reactions\/([^/]+)$/);
    if (!match || !postPattern.test(match[1]) || match[1].length > 64) return json({ error: 'Not found' }, 404, cors);
    const post = match[1];
    if (!env.DB) return json({ error: 'Reactions are unavailable' }, 503, cors);

    try {
      if (request.method === 'GET') return json({ counts: await countsFor(env.DB, post) }, 200, cors);
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, cors);
      if (!cors['Access-Control-Allow-Origin']) return json({ error: 'Origin not allowed' }, 403);
      if (!env.IP_HASH_KEY) return json({ error: 'Reactions are unavailable' }, 503, cors);
      const ip = request.headers.get('CF-Connecting-IP');
      if (!ip) return json({ error: 'Reactions are unavailable' }, 503, cors);
      if (Number(request.headers.get('Content-Length') || 0) > 512) return json({ error: 'Invalid reaction' }, 400, cors);
      const text = await request.text();
      if (text.length > 512) return json({ error: 'Invalid reaction' }, 400, cors);
      let body;
      try { body = JSON.parse(text); } catch { return json({ error: 'Invalid reaction' }, 400, cors); }
      if (!body || typeof body !== 'object' || Array.isArray(body) || !visitorPattern.test(body.visitorId || '') || !choices.includes(body.choice)) {
        return json({ error: 'Invalid reaction' }, 400, cors);
      }

      const existing = await env.DB.prepare('SELECT 1 FROM votes WHERE post = ? AND visitor_id = ?').bind(post, body.visitorId).first();
      const now = Math.floor(Date.now() / 1000);
      const day = new Date().toISOString().slice(0, 10);
      const ipHash = await hashIp(ip, day, env.IP_HASH_KEY);
      if (!existing) {
        const page = await fetch(`https://sangvo1991.github.io/blog/posts/${post}/`, { method: 'HEAD' });
        if (!page.ok) return json({ error: 'Post not found' }, 404, cors);
        const row = await env.DB.prepare('SELECT COUNT(*) AS total FROM votes WHERE post = ? AND day = ? AND ip_hash = ?').bind(post, day, ipHash).first();
        if (Number(row?.total || 0) >= dailyIpLimitPerPost) return json({ error: 'Too many reactions from this network today' }, 429, cors);
      }

      await env.DB.prepare(`INSERT INTO votes (post, visitor_id, choice, ip_hash, day, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(post, visitor_id) DO UPDATE SET choice = excluded.choice, updated_at = excluded.updated_at`)
        .bind(post, body.visitorId, body.choice, ipHash, day, now, now).run();
      return json({ counts: await countsFor(env.DB, post), choice: body.choice }, 200, cors);
    } catch {
      return json({ error: 'Reactions are temporarily unavailable' }, 503, cors);
    }
  },
};

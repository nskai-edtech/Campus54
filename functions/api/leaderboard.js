// GET /api/leaderboard  ->  { players: [{nick, score}] }  (top 50)
// Cached at Cloudflare's edge for 30 seconds, so many viewers cost almost nothing.
import { pipeline, json } from "../_redis.js";

export async function onRequestGet({ request, env, waitUntil }) {
  const cache = caches.default;
  const fresh = new URL(request.url).searchParams.has("fresh");
  const cacheKey = new Request(new URL("/api/leaderboard", request.url).toString());
  if (!fresh) {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  }
  try {
    const [players] = await pipeline(env, [["ZREVRANGE", "c54:players", "0", "49", "WITHSCORES"]]);
    const ids = [];
    for (let i = 0; i < players.length; i += 2) ids.push(players[i]);
    const names = ids.length ? await pipeline(env, ids.map((id) => ["HGET", "c54:player:" + id, "nick"])) : [];
    const top = ids.map((id, i) => ({ nick: names[i] || "Player", score: Number(players[i * 2 + 1]) }));
    const out = json(200, { players: top }, "public, max-age=0, s-maxage=30");
    waitUntil(cache.put(cacheKey, out.clone()));
    return out;
  } catch (err) {
    console.error("leaderboard read failed:", err.message);
    return json(503, { error: "Ranking unavailable right now." });
  }
}

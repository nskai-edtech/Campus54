// Minimal Upstash Redis REST client (no npm packages, so the site keeps no build step).
// Needs UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in the Cloudflare Pages project settings.
// Every key the game uses starts with "c54:" so it can share a database safely.

export async function pipeline(env, commands) {
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("not-configured");
  const res = await fetch(url.replace(/\/$/, "") + "/pipeline", {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error("redis-" + res.status);
  const out = await res.json();
  return out.map((r) => {
    if (r.error) throw new Error("redis: " + r.error);
    return r.result;
  });
}

export function json(status, data, cache = "no-store") {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache },
  });
}

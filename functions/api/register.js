// POST /api/register  { name, email, gender, age, country, org, consent, lang, website, token }
// Saves one registration per email address in D1 (binding DB) and emails a
// confirmation. A failed email never loses the registration: it stays with
// email_sent = 0 and can be sent later (see /api/admin).
import { pipeline, json } from "../_redis.js";
import { sendMail, mailReady } from "../_ses.js";
import { confirmation } from "../_confirm.js";

const GENDERS = ["female", "male"];
const AGES = ["under-18", "18-24", "25-34", "35-44", "45+"];

const clean = (v, max) => (typeof v === "string" ? v.normalize("NFKC").replace(/[\p{Cc}<>]/gu, "").replace(/\s+/g, " ").trim().slice(0, max) : "");

// Many students share one address on campus Wi-Fi, so the limit is generous.
// If Redis is unreachable, registration carries on.
async function tooMany(env, ip) {
  try {
    const key = "c54:reg-rate:" + ip;
    const [hits] = await pipeline(env, [["INCR", key], ["EXPIRE", key, "600", "NX"]]);
    return hits > 60;
  } catch { return false; }
}

async function human(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET);
  form.append("response", typeof token === "string" ? token : "");
  form.append("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
  return (await res.json()).success === true;
}

export async function onRequest({ request, env, waitUntil }) {
  if (request.method !== "POST") return json(405, { code: "method" });
  let body;
  try { body = await request.json(); } catch { body = null; }
  if (!body || typeof body !== "object") return json(400, { code: "invalid" });
  if (body.website) return json(200, { ok: true }); // hidden field only bots fill in

  const name = clean(body.name, 80);
  const email = clean(body.email, 254).toLowerCase();
  const org = clean(body.org, 120);
  const country = typeof body.country === "string" && /^[A-Z]{2}$/.test(body.country) ? body.country : "";
  const lang = body.lang === "fr" ? "fr" : "en";
  if (name.length < 2 || org.length < 2 || !country || !GENDERS.includes(body.gender) || !AGES.includes(body.age) ||
      !/^[^\s@,;"]+@[^\s@,;"]+\.[^\s@,;"]{2,}$/.test(email) || body.consent !== true) {
    return json(400, { code: "invalid" });
  }

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  try {
    if (await tooMany(env, ip)) return json(429, { code: "slow" });
    if (!(await human(env, body.token, ip))) return json(403, { code: "bot" });

    // A repeat registration changes nothing and sends nothing, and gets the same
    // answer, so the form cannot be used to find out who has registered.
    const row = await env.DB.prepare(
      "INSERT INTO registrations (email, name, gender, age_range, country, org, lang) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(email) DO NOTHING RETURNING id"
    ).bind(email, name, body.gender, body.age, country, org, lang).first();

    if (row && mailReady(env)) {
      waitUntil((async () => {
        try {
          await sendMail(env, confirmation(env, lang, email));
          await env.DB.prepare("UPDATE registrations SET email_sent = 1 WHERE id = ?").bind(row.id).run();
        } catch (err) { console.error("confirmation failed:", err.message); }
      })());
    }
    return json(200, { ok: true });
  } catch (err) {
    console.error("registration failed:", err.message);
    return json(503, { code: "down" });
  }
}

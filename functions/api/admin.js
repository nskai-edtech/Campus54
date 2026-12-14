// Organisers only. The browser asks for a username (anything) and a password
// (the ADMIN_TOKEN secret).
//   GET  /api/admin   downloads all registrations as a spreadsheet (CSV)
//   POST /api/admin   sends up to 20 confirmations that have not gone out yet
import { json } from "../_redis.js";
import { sendMail, mailReady } from "../_ses.js";
import { confirmation } from "../_confirm.js";

function allowed(request, env) {
  if (!env.ADMIN_TOKEN) return false;
  const [type, value] = (request.headers.get("Authorization") || "").split(" ");
  if (type !== "Basic" || !value) return false;
  try { return atob(value).split(":").slice(1).join(":") === env.ADMIN_TOKEN; } catch { return false; }
}

// A cell starting with = + - @ would run as a formula in a spreadsheet.
const cell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
};

export async function onRequest({ request, env }) {
  if (!allowed(request, env)) {
    return new Response("Not allowed", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Campus 54"' } });
  }
  if (request.method === "GET") {
    const cols = ["id", "name", "email", "gender", "age_range", "country", "org", "lang", "created_at", "email_sent"];
    const { results } = await env.DB.prepare(`SELECT ${cols.join(", ")} FROM registrations ORDER BY id`).all();
    const csv = [cols.join(","), ...results.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
    return new Response("﻿" + csv, { headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="campus54-registrations.csv"',
      "Cache-Control": "no-store",
    } });
  }
  if (request.method === "POST") {
    if (!mailReady(env)) return json(503, { error: "Mail is not set up" });
    const { results } = await env.DB.prepare("SELECT id, email, lang FROM registrations WHERE email_sent = 0 ORDER BY id LIMIT 20").all();
    let sent = 0, error = null;
    for (const r of results) {
      try {
        await sendMail(env, confirmation(env, r.lang, r.email));
        await env.DB.prepare("UPDATE registrations SET email_sent = 1 WHERE id = ?").bind(r.id).run();
        sent++;
      } catch (err) { error = err.message; break; }
    }
    return json(200, { sent, error });
  }
  return json(405, { error: "GET or POST" });
}

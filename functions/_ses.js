// Sends mail through Amazon SES (API v2), signing the request with AWS
// Signature Version 4. Needs AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY,
// AWS_REGION and MAIL_FROM set on the Pages project.
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const sha256 = async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));

async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", typeof key === "string" ? enc.encode(key) : key,
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", k, enc.encode(msg));
}

// Returns the headers to send. `amzDate` looks like 20150830T123600Z.
export async function sign({ method, host, path, body, headers = {}, region, service, accessKey, secretKey, amzDate }) {
  const day = amzDate.slice(0, 8);
  const all = { ...headers, host, "x-amz-date": amzDate };
  const names = Object.keys(all).sort();
  const canonical = [method, path, "", names.map((n) => n + ":" + all[n] + "\n").join(""), names.join(";"), await sha256(body)].join("\n");
  const scope = [day, region, service, "aws4_request"].join("/");
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, await sha256(canonical)].join("\n");
  let key = await hmac("AWS4" + secretKey, day);
  for (const part of [region, service, "aws4_request"]) key = await hmac(key, part);
  all.authorization = `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${names.join(";")}, Signature=${hex(await hmac(key, toSign))}`;
  delete all.host; // fetch sets it
  return all;
}

export const mailReady = (env) => !!(env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY && env.AWS_REGION && env.MAIL_FROM);

export async function sendMail(env, { to, subject, text, html }) {
  const host = `email.${env.AWS_REGION}.amazonaws.com`;
  const path = "/v2/email/outbound-emails";
  const body = JSON.stringify({
    FromEmailAddress: env.MAIL_FROM,
    ReplyToAddresses: ["campus54@nskai.org"],
    Destination: { ToAddresses: [to] },
    Content: { Simple: {
      Subject: { Data: subject, Charset: "UTF-8" },
      Body: { Text: { Data: text, Charset: "UTF-8" }, Html: { Data: html, Charset: "UTF-8" } },
    } },
  });
  const headers = await sign({
    method: "POST", host, path, body, headers: { "content-type": "application/json" },
    region: env.AWS_REGION, service: "ses",
    accessKey: env.AWS_ACCESS_KEY_ID, secretKey: env.AWS_SECRET_ACCESS_KEY,
    amzDate: new Date().toISOString().replace(/[-:]|\.\d{3}/g, ""),
  });
  const res = await fetch("https://" + host + path, { method: "POST", headers, body });
  if (!res.ok) throw new Error(`SES ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

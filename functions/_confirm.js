// The confirmation email, in English or French. The person's name is left out
// on purpose: anyone can type anyone's address into the form, so the email must
// not carry text chosen by the sender.
const SITE = "https://campus54.nskai.org";
const DISCORD = "https://discord.gg/whV2YMMT6";
const WHATSAPP = "https://whatsapp.com/channel/0029VbEiECoJZg3zb3cPci2m";
const SOCIALS = [
  ["LinkedIn", "https://www.linkedin.com/company/nskai/"],
  ["X", "https://x.com/NskAiCommunity"],
  ["Instagram", "https://www.instagram.com/nskaicommunity/"],
  ["TikTok", "https://www.tiktok.com/@nsk.ai"],
  ["YouTube", "https://www.youtube.com/@Nskaicommunity"],
];

const TEXT = {
  en: {
    subject: "You're registered for Campus 54",
    hello: "Hello,",
    done: "You're registered for Campus 54, the free online global AI summit by NSK AI, 28–30 January 2027.",
    title: "You're in.",
    follow: "Follow NSK AI",
    next: "We'll email you the joining details before the summit.",
    discord: "Join the community on Discord",
    whatsapp: "Follow announcements on WhatsApp",
    ignore: "Didn't register? Ignore this email, or reply and we'll delete your details.",
  },
  fr: {
    subject: "Votre inscription à Campus 54 est confirmée",
    hello: "Bonjour,",
    done: "Vous êtes inscrit à Campus 54, le sommet mondial de l'IA de NSK AI, gratuit et en ligne, du 28 au 30 janvier 2027.",
    title: "C'est fait.",
    follow: "Suivez NSK AI",
    next: "Nous vous enverrons les informations de connexion par e-mail avant le sommet.",
    discord: "Rejoignez la communauté sur Discord",
    whatsapp: "Suivez les annonces sur WhatsApp",
    ignore: "Vous ne vous êtes pas inscrit ? Ignorez cet e-mail, ou répondez-y et nous supprimerons vos données.",
  },
};

// Email apps ignore web fonts and stylesheets, so this is one safe font,
// inline styles and tables, in the colours of the website.
const FONT = "font-family:Arial,Helvetica,sans-serif;";

const button = (label, url, bg) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px"><tr><td align="center" bgcolor="${bg}" style="border:3px solid #0A0A12"><a href="${url}" style="${FONT}display:block;padding:14px;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none">${label}</a></td></tr></table>`;

export function confirmation(env, lang, to) {
  const t = TEXT[lang] || TEXT.en;
  const links = [[t.discord, DISCORD], [t.whatsapp, WHATSAPP]];
  const text = [t.hello, t.done, t.next, ...links.map(([l, u]) => l + ": " + u),
    t.follow + ":\n" + SOCIALS.map(([l, u]) => l + ": " + u).join("\n"), t.ignore, "Campus 54 by NSK AI"].join("\n\n");
  const p = (v, extra = "") => `<p style="${FONT}font-size:16px;line-height:1.6;color:#0A0A12;margin:0 0 16px;${extra}">${v}</p>`;
  const html = `<!doctype html><html lang="${lang === "fr" ? "fr" : "en"}"><body style="margin:0;padding:0;background:#FFC400">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#FFC400"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:4px solid #0A0A12">
<tr><td><a href="${SITE}"><img src="${SITE}/assets/img/share.png" width="552" alt="Campus 54 by NSK AI · 28–30 January 2027" style="display:block;width:100%;height:auto;border:0;border-bottom:4px solid #0A0A12"></a></td></tr>
<tr><td style="padding:28px 24px 14px">
<h1 style="${FONT}font-size:30px;line-height:1.1;text-transform:uppercase;color:#E00000;margin:0 0 18px">${t.title}</h1>
${p(t.hello)}${p(t.done, "font-weight:bold")}${p(t.next, "margin-bottom:24px")}
${button(t.discord, DISCORD, "#E00000")}${button(t.whatsapp, WHATSAPP, "#0A0A12")}
</td></tr>
<tr><td align="center" bgcolor="#0A0A12" style="padding:20px 16px">
<p style="${FONT}font-size:13px;font-weight:bold;text-transform:uppercase;color:#FFC400;margin:0 0 10px">${t.follow}</p>
<p style="${FONT}font-size:14px;line-height:2.2;margin:0">${SOCIALS.map(([l, u]) => `<a href="${u}" style="color:#ffffff;margin:0 8px;white-space:nowrap">${l}</a>`).join(" ")}</p>
</td></tr>
</table>
<p style="${FONT}font-size:12px;line-height:1.5;color:#0A0A12;max-width:520px;margin:16px auto 0">${t.ignore}<br>Campus 54 by NSK AI</p>
</td></tr></table></body></html>`;
  return { to, subject: t.subject, text, html };
}

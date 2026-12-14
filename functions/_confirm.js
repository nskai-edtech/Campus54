// The confirmation email, in English or French. The person's name is left out
// on purpose: anyone can type anyone's address into the form, so the email must
// not carry text chosen by the sender.
const DISCORD = "https://discord.gg/whV2YMMT6";

const TEXT = {
  en: {
    subject: "You're registered for Campus 54",
    hello: "Hello,",
    done: "You're registered for Campus 54, the free online global AI summit by NSK AI, 28–30 January 2027.",
    next: "We'll email you the joining details before the summit.",
    discord: "Join the community on Discord",
    whatsapp: "Follow announcements on WhatsApp",
    ignore: "Didn't register? Ignore this email, or reply and we'll delete your details.",
  },
  fr: {
    subject: "Votre inscription à Campus 54 est confirmée",
    hello: "Bonjour,",
    done: "Vous êtes inscrit à Campus 54, le sommet mondial de l'IA de NSK AI, gratuit et en ligne, du 28 au 30 janvier 2027.",
    next: "Nous vous enverrons les informations de connexion par e-mail avant le sommet.",
    discord: "Rejoignez la communauté sur Discord",
    whatsapp: "Suivez les annonces sur WhatsApp",
    ignore: "Vous ne vous êtes pas inscrit ? Ignorez cet e-mail, ou répondez-y et nous supprimerons vos données.",
  },
};

export function confirmation(env, lang, to) {
  const t = TEXT[lang] || TEXT.en;
  const links = [[t.discord, DISCORD]];
  if (env.WHATSAPP_URL) links.push([t.whatsapp, env.WHATSAPP_URL]);
  const text = [t.hello, t.done, t.next, ...links.map(([l, u]) => l + ": " + u), t.ignore, "Campus 54 by NSK AI"].join("\n\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#0A0A12;max-width:520px">
<h1 style="color:#E00000;margin:0 0 4px">CAMPUS 54</h1><p style="margin:0 0 20px">by NSK AI</p>
<p>${t.hello}</p><p><strong>${t.done}</strong></p><p>${t.next}</p>
${links.map(([l, u]) => `<p><a href="${u}" style="display:inline-block;background:#E00000;color:#fff;padding:12px 18px;text-decoration:none;font-weight:bold">${l}</a></p>`).join("")}
<p style="font-size:13px;color:#555">${t.ignore}</p></div>`;
  return { to, subject: t.subject, text, html };
}

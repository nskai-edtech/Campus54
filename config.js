/*
 * Campus 54 site settings. This is the only file you need to edit for links.
 * Paste each Google Form's share link between the quotes.
 * While a link is empty, its button scrolls to the speakers section instead.
 */
window.CAMPUS54 = {
  forms: {
    en: "https://forms.gle/j43KSvppZR3Pyz5v7",   // English application form
    fr: "https://forms.gle/j7riinMegvDWabHZ7",   // French application form (formulaire en français)
    ar: "https://forms.gle/Y5xoSbZTownZkYrH7"    // Arabic application form (الاستمارة بالعربية)
  },
  // Sponsor form (for example an Airtable form link). While empty, the
  // "Sponsor Campus 54" button opens an email to campus54@nskai.org instead.
  sponsorForm: "https://airtable.com/appnFpzuvDqNXK20a/pagB69cyQFkulVoSu/form",
  // Call for communities form, opened by "Partner with us". While empty, that
  // button opens an email to campus54@nskai.org instead.
  // NSK AI Discord, opened by "Join the community" and the footer DISCORD button.
  discord: "https://discord.gg/whV2YMMT6",
  communityForm: "https://forms.gle/5GLqxYhzr8sLs78FA",
  // WhatsApp channel link. While empty, the button after registering is hidden.
  whatsapp: "https://whatsapp.com/channel/0029VbEiECoJZg3zb3cPci2m",
  // Cloudflare Turnstile site key (bot check on /register). Empty = off.
  turnstileSiteKey: "",
  // Countdown target: 28 January 2027, 00:00 Lagos time (WAT, UTC+1)
  eventStart: "2027-01-28T00:00:00+01:00"
};

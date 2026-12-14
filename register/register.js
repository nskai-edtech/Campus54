(function () {
  var cfg = window.CAMPUS54 || {};
  var form = document.getElementById("reg-form");
  var select = form.elements.country;

  // ---------- country list, named in the page's language ----------
  var CODES = ("AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ " +
    "DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP " +
    "KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ " +
    "OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ " +
    "UA UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW").split(" ");

  function fillCountries() {
    var lang = document.documentElement.lang || "en";
    var names = window.Intl && Intl.DisplayNames ? new Intl.DisplayNames([lang], { type: "region" }) : null;
    var chosen = select.value;
    while (select.options.length > 1) select.remove(1);
    CODES.map(function (c) { return [c, names ? names.of(c) : c]; })
      .sort(function (a, b) { return a[1].localeCompare(b[1], lang); })
      .forEach(function (p) { select.add(new Option(p[1], p[0])); });
    select.value = chosen;
  }
  fillCountries();
  new MutationObserver(fillCountries).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  if (cfg.whatsapp && cfg.whatsapp.trim()) {
    var wa = document.getElementById("whatsapp");
    wa.href = cfg.whatsapp.trim();
    wa.hidden = false;
  }

  // ---------- bot check (only when a site key is set in config.js) ----------
  var widget = null;
  if (cfg.turnstileSiteKey) {
    window.onTurnstile = function () {
      widget = window.turnstile.render("#turnstile", { sitekey: cfg.turnstileSiteKey });
    };
    var s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstile";
    document.head.appendChild(s);
  }

  function showError(code) {
    ["invalid", "slow", "bot", "down"].forEach(function (c) {
      document.getElementById("err-" + c).hidden = c !== code;
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var button = form.querySelector("button[type=submit]");
    button.disabled = true;
    showError(null);
    var f = form.elements;
    fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: f.name.value, email: f.email.value, gender: f.gender.value, age: f.age.value,
        country: f.country.value, org: f.org.value, consent: f.consent.checked, website: f.website.value,
        lang: document.documentElement.lang,
        token: widget !== null ? window.turnstile.getResponse(widget) : ""
      })
    }).then(function (res) {
      if (res.ok) {
        document.getElementById("form-view").hidden = true;
        var done = document.getElementById("done-view");
        done.hidden = false;
        done.focus();
        window.makeCard({ name: f.name.value.trim(), org: f.org.value.trim(), country: f.country.value });
        window.scrollTo(0, 0);
        return;
      }
      showError({ 400: "invalid", 403: "bot", 429: "slow" }[res.status] || "down");
      if (widget !== null) window.turnstile.reset(widget);
    }).catch(function () { showError("down"); })
      .then(function () { button.disabled = false; });
  });
})();

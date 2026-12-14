// "I'll be attending" card. Everything is drawn on the person's own device:
// the photo is never uploaded.
(function () {
  var canvas = document.getElementById("card");
  var g = canvas.getContext("2d");
  var me = null, photo = null, planet = "mars", images = {};

  function load(src) {
    return images[src] || (images[src] = new Promise(function (ok, fail) {
      var i = new Image();
      i.onload = function () { ok(i); };
      i.onerror = function () { delete images[src]; fail(); };
      i.src = src;
    }));
  }

  // Shrinks the text until it fits the width.
  function line(text, y, size, weight, family) {
    do { g.font = weight + " " + size + "px " + family; size -= 2; } while (g.measureText(text).width > 960 && size > 14);
    g.fillText(text, 540, y);
  }

  var turn = 0;
  function draw() {
    var mine = ++turn;
    var lang = document.documentElement.lang === "fr" ? "fr" : "en";
    var fonts = document.fonts ? Promise.all([
      document.fonts.load("900 58px 'Argentum Sans'"), document.fonts.load("800 34px Urbanist"), document.fonts.load("120px 'Press Start 2P'")
    ]).catch(function () {}) : Promise.resolve();
    return Promise.all([load("/assets/cards/" + planet + "-" + lang + ".png"), load("/assets/cards/" + planet + "-planets.png"), fonts]).then(function (r) {
      if (mine !== turn) return;
      g.drawImage(r[0], 0, 0);
      g.textAlign = "center";
      g.textBaseline = "middle";
      if (photo) {
        var side = Math.min(photo.width, photo.height); // centre square
        g.drawImage(photo, (photo.width - side) / 2, (photo.height - side) / 2, side, side, 290, 419, 500, 500);
      } else {
        g.fillStyle = "#E00000";
        g.font = "150px 'Press Start 2P'";
        g.fillText("54", 540, 675);
      }
      g.drawImage(r[1], 0, 0);
      var names = window.Intl && Intl.DisplayNames ? new Intl.DisplayNames([lang], { type: "region" }) : null;
      var country = names ? names.of(me.country) : me.country;
      g.fillStyle = "#0A0A12";
      line(me.name, 977, 58, 900, "'Argentum Sans', sans-serif");
      line(me.org ? me.org + " · " + country : country, 1030, 34, 800, "Urbanist, sans-serif");
      document.getElementById("card-preview").src = canvas.toDataURL("image/jpeg", 0.92);
    }).catch(function () {});
  }

  document.getElementById("card-photo").addEventListener("change", function (e) {
    var file = e.target.files[0];
    if (!file) return;
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () { photo = img; URL.revokeObjectURL(url); draw(); };
    img.src = url;
  });

  document.querySelectorAll("[data-planet]").forEach(function (b) {
    b.addEventListener("click", function () {
      planet = b.dataset.planet;
      document.querySelectorAll("[data-planet]").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      draw();
    });
  });

  function withFile(fn) {
    draw().then(function () {
      canvas.toBlob(function (blob) { if (blob) fn(blob); }, "image/jpeg", 0.92);
    });
  }

  function download(blob) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "campus54-card.jpg";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
  }

  document.getElementById("card-save").addEventListener("click", function () { withFile(download); });

  // The share button appears only where the phone can share a picture.
  var share = document.getElementById("card-share");
  try {
    if (navigator.canShare && navigator.canShare({ files: [new File([""], "a.jpg", { type: "image/jpeg" })] })) share.hidden = false;
  } catch (e) {}
  share.addEventListener("click", function () {
    canvas.toBlob(function (blob) {
      navigator.share({ files: [new File([blob], "campus54-card.jpg", { type: "image/jpeg" })], text: document.getElementById("card-caption").textContent })
        .catch(function () {});
    }, "image/jpeg", 0.92);
  });

  document.getElementById("card-copy").addEventListener("click", function () {
    if (navigator.clipboard) navigator.clipboard.writeText(document.getElementById("card-caption").textContent).catch(function () {});
  });

  new MutationObserver(function () { if (me) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  window.makeCard = function (person) { me = person; draw(); };
})();

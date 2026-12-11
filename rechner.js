/* Brennerei Waibel – Sortiment, Flaschen-Rechner und Anfrage */
(function () {
  "use strict";

  // ===== Einstellungen (hier ändern) =====
  var EINSTELLUNGEN = {
    mindestFlaschen: 6,
    flaschenProPaket: 4,
    portoProPaket: 7.90,
    mwst: 19,
    email: "" // E-Mail-Adresse für Anfragen eintragen, dann erscheint der Knopf „Per E-Mail senden“
  };

  var SORTEN = [
    { id: "williams", name: "Williams-Christ Birnenbrand", art: "Obstbrand", vol: "40 % vol.", bild: "bilder/flasche-williams.webp",
      text: "Klassischer Birnenbrand aus Williams-Christ-Birnen mit feinem, fruchtigem Duft.",
      medaille: { stufe: "bronze", text: "Bronze 2012" },
      preise: { "1,0 l": 19.50, "0,7 l": 14.50, "0,5 l": 11.50, "0,35 l": 9.00 } },
    { id: "kirsch", name: "Kirschwasser", art: "Obstbrand", vol: "40 % vol.", bild: "bilder/flasche-kirsch.webp",
      text: "Aromatischer Kirschbrand mit klarer Fruchtnote. Der Jahrgang 2018 wurde mit Silber ausgezeichnet.",
      medaille: { stufe: "silber", text: "Silber · Baden Best Spirits 2020" },
      preise: { "1,0 l": 19.50, "0,7 l": 14.50, "0,5 l": 11.50, "0,35 l": 9.00 } },
    { id: "mirabelle", name: "Mirabellenwasser", art: "Obstbrand", vol: "40 % vol.", bild: "bilder/flasche-mirabelle.webp",
      text: "Feiner Mirabellenbrand mit weichem Duft und eleganter Steinobstnote.",
      medaille: { stufe: "gold", text: "Gold 2012" },
      preise: { "1,0 l": 19.50, "0,7 l": 14.50, "0,5 l": 11.50, "0,35 l": 9.00 } },
    { id: "zwetschge", name: "Zwetschgenwasser", art: "Obstbrand", vol: "40 % vol.", bild: "bilder/flasche-zwetschge.webp",
      text: "Charakterstarker Zwetschgenbrand, würzig, rund und traditionell gebrannt.",
      preise: { "1,0 l": 14.50, "0,7 l": 11.50, "0,5 l": 9.50, "0,35 l": 8.50 } },
    { id: "obstbrand", name: "Bodensee-Obstbrand aus Äpfeln und Birnen", art: "Klassiker", vol: "42 % vol.", bild: "bilder/flasche-obstbrand.webp",
      text: "Der traditionelle Obstler vom Bodensee aus Äpfeln und Birnen. Der Jahrgang 2011 wurde mit Bronze ausgezeichnet.",
      medaille: { stufe: "bronze", text: "Bronze · Baden Best Spirits 2020" },
      preise: { "1,0 l": 12.00, "0,7 l": 10.00, "0,5 l": 8.00 } },
    { id: "korn", name: "Kornbrand", art: "Klassiker", vol: "42 % vol.", bild: "",
      text: "Milder, ehrlicher Kornbrand, klar und geradlinig.",
      preise: { "1,0 l": 12.00, "0,7 l": 10.00, "0,5 l": 8.00 } },
    { id: "brombeer", name: "Brombeer-Likör", art: "Likör", vol: "", bild: "",
      text: "Fruchtige Besonderheit, je nach Saison und Verfügbarkeit. Bitte direkt anfragen.",
      preise: null }
  ];

  var auswahl = {}; // Schlüssel "id|größe" -> Menge
  var $ = function (s) { return document.querySelector(s); };
  var euro = function (n) { return n.toFixed(2).replace(".", ",") + " €"; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var finde = function (id) { return SORTEN.filter(function (s) { return s.id === id; })[0]; };

  // ===== Sortiment anzeigen =====
  function zeigeSorten() {
    var html = SORTEN.map(function (s) {
      var bild = s.bild
        ? '<div class="sorte-bild"><img src="' + s.bild + '" width="158" height="900" loading="lazy" alt="Flasche ' + esc(s.name) + ' der Brennerei Waibel"></div>'
        : '<div class="sorte-bild ohne">' + esc(s.art) + '</div>';
      var medaille = s.medaille ? '<span class="preis-medaille"><span class="punkt ' + s.medaille.stufe + '"></span>' + esc(s.medaille.text) + "</span>" : "";
      var preise = s.preise
        ? '<div class="groessen">' + Object.keys(s.preise).map(function (g) {
            return '<div class="groesse"><span>' + g + "</span><b>" + euro(s.preise[g]) + '</b><button type="button" data-id="' + s.id + '" data-g="' + g + '" aria-label="' + esc(s.name) + " " + g + ' hinzufügen">+</button></div>';
          }).join("") + "</div>"
        : '<p class="anfrage-preis">Preis auf Anfrage</p>';
      return '<article class="sorte" id="sorte-' + s.id + '">' + bild + "<div>" +
        '<p class="art">' + esc(s.art) + "</p><h3>" + esc(s.name) + "</h3>" +
        (s.vol ? '<p class="info">' + s.vol + "</p>" : "") + medaille +
        '<p class="info">' + esc(s.text) + "</p>" + preise + "</div></article>";
    }).join("");
    $("#sorten").innerHTML = html;
    $("#sorten").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-id]");
      if (!b) return;
      aendere(b.dataset.id + "|" + b.dataset.g, 1);
      b.textContent = "✓";
      setTimeout(function () { b.textContent = "+"; }, 700);
    });
  }

  function aendere(schluessel, d) {
    auswahl[schluessel] = (auswahl[schluessel] || 0) + d;
    if (auswahl[schluessel] <= 0) delete auswahl[schluessel];
    rechne();
  }

  // ===== Rechner =====
  function rechne() {
    var flaschen = 0, ware = 0, zeilen = [], text = [];
    Object.keys(auswahl).forEach(function (k) {
      var t = k.split("|"), s = finde(t[0]), g = t[1], n = auswahl[k], p = s.preise[g];
      flaschen += n; ware += n * p;
      zeilen.push('<div class="zeile"><div><strong>' + esc(s.name) + "</strong><small>" + g + " · " + s.vol + " · " + euro(p) + ' pro Flasche</small></div>' +
        '<div class="menge"><button type="button" data-k="' + k + '" data-d="-1" aria-label="weniger">−</button><b>' + n + '</b><button type="button" data-k="' + k + '" data-d="1" aria-label="mehr">+</button></div></div>');
      text.push(n + " × " + s.name + " (" + g + ", " + s.vol + ") à " + euro(p));
    });
    var E = EINSTELLUNGEN;
    var pakete = flaschen ? Math.ceil(flaschen / E.flaschenProPaket) : 0;
    var rest = flaschen % E.flaschenProPaket;
    var voll = Math.floor(flaschen / E.flaschenProPaket);
    var paketText = pakete === 0 ? "0 Pakete" : pakete + (pakete === 1 ? " Paket" : " Pakete") + " (" +
      [voll ? voll + " × " + E.flaschenProPaket + "er" : "", rest ? "1 × " + rest + "er" : ""].filter(Boolean).join(" + ") + ")";
    var porto = pakete * E.portoProPaket;
    var summe = ware + porto;
    var mwst = summe * E.mwst / (100 + E.mwst);

    $("#auswahl").innerHTML = zeilen.length ? zeilen.join("") : '<p class="leer">Noch keine Flasche ausgewählt. Wählen Sie oben im Sortiment eine Größe.</p>';
    $("#r-flaschen").textContent = flaschen;
    $("#r-ware").textContent = euro(ware);
    $("#r-pakete").textContent = paketText;
    $("#r-porto").textContent = euro(porto);
    $("#r-mwst").textContent = euro(mwst);
    $("#r-summe").textContent = euro(summe);
    var h = $("#r-hinweis");
    if (flaschen > 0 && flaschen < E.mindestFlaschen) { h.hidden = false; h.textContent = "Bitte mindestens " + E.mindestFlaschen + " Flaschen auswählen. Aktuell: " + flaschen + "."; }
    else h.hidden = true;

    $("#anfrage-auswahl").innerHTML = text.length
      ? "<ul>" + text.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul><p><strong>Summe:</strong> " + euro(summe) + " · " + paketText + "</p>"
      : '<p class="leer">Noch keine Auswahl getroffen.</p>';

    rechne.zusammenfassung = text.length
      ? text.join("\n") + "\n\nFlaschen: " + flaschen + "\nPakete: " + paketText + "\nPorto: " + euro(porto) + "\nUnverbindliche Summe: " + euro(summe)
      : "Noch keine Auswahl.";
    aktualisiereMail();
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest(".menge button");
    if (b) aendere(b.dataset.k, Number(b.dataset.d));
  });

  // ===== Anfrage =====
  function anfrageText() {
    var f = $("#anfrage");
    return "Guten Tag Herr Waibel,\n\nich interessiere mich für folgende Auswahl:\n\n" + (rechne.zusammenfassung || "Noch keine Auswahl.") +
      "\n\nBitte bestätigen Sie mir Verfügbarkeit und Versand oder Abholung.\n\n" +
      (f.nachricht.value ? f.nachricht.value + "\n\n" : "") +
      "Name: " + f.name.value + "\nTelefon: " + f.telefon.value + "\nOrt: " + f.ort.value + "\n";
  }
  function aktualisiereMail() {
    var m = $("#mail-knopf");
    if (!EINSTELLUNGEN.email) { m.hidden = true; return; }
    m.hidden = false;
    m.href = "mailto:" + EINSTELLUNGEN.email + "?subject=" + encodeURIComponent("Anfrage Obstbrand") + "&body=" + encodeURIComponent(anfrageText());
  }
  $("#anfrage").addEventListener("input", aktualisiereMail);
  $("#anfrage").addEventListener("submit", function (e) {
    e.preventDefault();
    var meldung = $("#anfrage-meldung");
    if (!this.alter.checked) { meldung.textContent = "Bitte bestätigen Sie, dass Sie mindestens 18 Jahre alt sind."; return; }
    var t = anfrageText();
    var fertig = function () { meldung.textContent = "Der Anfrage-Text ist kopiert. Sie können ihn jetzt in eine Nachricht einfügen oder beim Anruf vorlesen."; };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(fertig, function () { meldung.textContent = t; });
    else meldung.textContent = t;
  });

  // ===== Großansicht für Urkunden und Fotos =====
  var dlg = $("#gross");
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-gross]");
    if (!b || !dlg.showModal) return;
    var img = dlg.querySelector("img");
    img.src = b.dataset.gross;
    img.alt = b.querySelector("img").alt;
    dlg.showModal();
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.classList.contains("zu")) dlg.close(); });

  // ===== Menü auf dem Handy =====
  var mk = $(".menu-knopf"), menu = $("#menu");
  mk.addEventListener("click", function () {
    var auf = menu.classList.toggle("offen");
    mk.setAttribute("aria-expanded", auf);
  });
  menu.addEventListener("click", function (e) { if (e.target.tagName === "A") { menu.classList.remove("offen"); mk.setAttribute("aria-expanded", "false"); } });

  zeigeSorten();
  rechne();
})();

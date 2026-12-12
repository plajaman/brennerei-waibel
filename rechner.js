/* Brennerei Waibel – Sortiment, Flaschen-Rechner und Anfrage */
(function () {
  "use strict";

  // ===== Einstellungen (hier ändern) =====
  var EINSTELLUNGEN = {
    mindestFlaschen: 6,
    flaschenProPaket: 4,
    portoProPaket: 7.90,
    mwst: 19,
    email: "michael-waibel@web.de" // E-Mail-Adresse für Anfragen
  };

  var SORTEN = [
    { id: "williams", name: "Williams-Christ Birnenbrand", art: "Obstbrand", vol: "40 % vol.", bild: "bilder/produkt-williams", obst: "Birnen",
      text: "Klassischer Birnenbrand aus Williams-Christ-Birnen mit feinem, fruchtigem Duft.",
      medaille: { stufe: "bronze", text: "Bronze 2012" },
      preise: { "1,0 l": 19.50, "0,7 l": 14.50, "0,5 l": 11.50, "0,35 l": 9.00 } },
    { id: "kirsch", name: "Kirschwasser", art: "Obstbrand", vol: "40 % vol.", bild: "bilder/produkt-kirsch", obst: "Kirschen",
      text: "Aromatischer Kirschbrand mit klarer Fruchtnote. Der Jahrgang 2018 wurde mit Silber ausgezeichnet.",
      medaille: { stufe: "silber", text: "Silber · Baden Best Spirits 2020" },
      preise: { "1,0 l": 19.50, "0,7 l": 14.50, "0,5 l": 11.50, "0,35 l": 9.00 } },
    { id: "mirabelle", name: "Mirabellenwasser", art: "Obstbrand", vol: "40 % vol.", bild: "bilder/produkt-mirabelle", obst: "Mirabellen",
      text: "Feiner Mirabellenbrand mit weichem Duft und eleganter Steinobstnote.",
      medaille: { stufe: "gold", text: "Gold 2012" },
      preise: { "1,0 l": 19.50, "0,7 l": 14.50, "0,5 l": 11.50, "0,35 l": 9.00 } },
    { id: "zwetschge", name: "Zwetschgenwasser", art: "Obstbrand", vol: "40 % vol.", bild: "bilder/produkt-zwetschge", obst: "Zwetschgen",
      text: "Charakterstarker Zwetschgenbrand, würzig, rund und traditionell gebrannt.",
      preise: { "1,0 l": 14.50, "0,7 l": 11.50, "0,5 l": 9.50, "0,35 l": 8.50 } },
    { id: "obstbrand", name: "Bodensee-Obstbrand aus Äpfeln und Birnen", art: "Klassiker", vol: "42 % vol.", bild: "bilder/produkt-obstbrand", obst: "Äpfeln und Birnen",
      text: "Der traditionelle Obstler vom Bodensee aus Äpfeln und Birnen. Der Jahrgang 2011 wurde mit Bronze ausgezeichnet.",
      medaille: { stufe: "bronze", text: "Bronze · Baden Best Spirits 2020" },
      preise: { "1,0 l": 12.00, "0,7 l": 10.00, "0,5 l": 8.00 } },
    { id: "korn", name: "Kornbrand", art: "Klassiker", vol: "42 % vol.", bild: "bilder/produkt-korn", obst: "Getreideähren", symbol: true,
      text: "Milder, ehrlicher Kornbrand, klar und geradlinig.",
      preise: { "1,0 l": 12.00, "0,7 l": 10.00, "0,5 l": 8.00 } },
    { id: "brombeer", name: "Brombeer-Likör", art: "Likör", vol: "", bild: "bilder/produkt-brombeer", obst: "Brombeeren", symbol: true,
      text: "Fruchtige Besonderheit, je nach Saison und Verfügbarkeit. Bitte direkt anfragen.",
      preise: null }
  ];

  var auswahl = {}; // Schlüssel "id|größe" -> Menge
  var korbOffen = false;
  function oeffneKorb() {
    korbOffen = true;
    var k = document.getElementById("korb"); k.classList.add("offen"); k.setAttribute("aria-hidden", "false");
    document.getElementById("korb-knopf").hidden = true;
  }
  function schliesseKorb() {
    korbOffen = false;
    var k = document.getElementById("korb"); k.classList.remove("offen"); k.setAttribute("aria-hidden", "true");
    document.getElementById("korb-knopf").hidden = !Object.keys(auswahl).length;
  }
  var $ = function (s) { return document.querySelector(s); };
  var setze = function (cls, wert, html) { document.querySelectorAll("." + cls).forEach(function (el) { if (html) el.innerHTML = wert; else el.textContent = wert; }); };
  var euro = function (n) { return n.toFixed(2).replace(".", ",") + " €"; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var finde = function (id) { return SORTEN.filter(function (s) { return s.id === id; })[0]; };

  // ===== Sortiment anzeigen =====
  function zeigeSorten() {
    var html = SORTEN.map(function (s) {
      var bild = s.bild
        ? '<button type="button" class="sorte-bild" data-gross="' + s.bild + '.webp" aria-label="' + esc(s.name) + ' groß ansehen"><img src="' + s.bild + '-klein.webp" srcset="' + s.bild + '-klein.webp 600w, ' + s.bild + '.webp 1200w" sizes="(max-width:760px) 92vw, 420px" width="600" height="400" loading="lazy" alt="' + (s.symbol ? "Symbolbild: " : "") + esc(s.name) + ' der Brennerei Waibel mit Etikett und ' + esc(s.obst || "Früchten") + '"></button>'
        : '<div class="sorte-bild ohne">' + esc(s.art) + '</div>';
      var medaille = s.medaille ? '<span class="preis-medaille"><span class="punkt ' + s.medaille.stufe + '"></span>' + esc(s.medaille.text) + "</span>" : "";
      var preise = s.preise
        ? '<div class="groessen">' + Object.keys(s.preise).map(function (g) {
            return '<div class="groesse"><span>' + g + "</span><b>" + euro(s.preise[g]) + '</b><button type="button" data-id="' + s.id + '" data-g="' + g + '" aria-label="' + esc(s.name) + " " + g + ' hinzufügen">+</button></div>';
          }).join("") + "</div>"
        : '<p class="anfrage-preis">Preis auf Anfrage</p>';
      return '<article class="sorte" id="sorte-' + s.id + '">' + bild + "<div>" +
        '<p class="art">' + esc(s.art) + (s.symbol ? ' <span class="symbol">· Symbolbild</span>' : "") + "</p><h3>" + esc(s.name) + "</h3>" +
        (s.vol ? '<p class="info">' + s.vol + "</p>" : "") + medaille +
        '<p class="info">' + esc(s.text) + "</p>" + preise + "</div></article>";
    }).join("");
    $("#sorten").innerHTML = html;
    $("#sorten").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-id]");
      if (!b) return;
      aendere(b.dataset.id + "|" + b.dataset.g, 1);
      oeffneKorb();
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

    setze("auswahl", zeilen.length ? zeilen.join("") : '<p class="leer">Noch keine Flasche ausgewählt. Wählen Sie oben im Sortiment eine Größe.</p>', true);
    setze("r-flaschen", flaschen);
    setze("r-ware", euro(ware));
    setze("r-pakete", paketText);
    setze("r-porto", euro(porto));
    setze("r-mwst", euro(mwst));
    setze("r-summe", euro(summe));
    document.querySelectorAll(".r-hinweis").forEach(function (h) {
      if (flaschen > 0 && flaschen < E.mindestFlaschen) { h.hidden = false; h.textContent = "Bitte mindestens " + E.mindestFlaschen + " Flaschen auswählen. Aktuell: " + flaschen + "."; }
      else h.hidden = true;
    });
    $("#korb-knopf").hidden = flaschen === 0 || korbOffen;
    if (flaschen === 0 && korbOffen) schliesseKorb();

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


  // ===== Bestellung als PDF =====
  function ladeJsPDF(fertig) {
    if (window.jspdf) return fertig();
    var sc = document.createElement("script");
    sc.src = "js/jspdf.umd.min.js";
    sc.onload = fertig;
    sc.onerror = function () { $("#anfrage-meldung").textContent = "Das PDF konnte nicht erstellt werden. Bitte versuchen Sie es später erneut."; };
    document.head.appendChild(sc);
  }
  function erstellePDF() {
    var f = $("#anfrage"), E = EINSTELLUNGEN;
    var doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    var L = 20, R = 190, y = 22;
    var gold = [176, 128, 40];
    doc.setFont("helvetica", "bold"); doc.setFontSize(20); doc.text("Brennerei Waibel", L, y);
    doc.setFontSize(9); doc.setTextColor(gold[0], gold[1], gold[2]); doc.text("BODENSEE OBSTBRAND", L, y + 6);
    doc.setTextColor(60); doc.setFont("helvetica", "normal");
    ["Michael Waibel", "Erpfelweg 5", "88662 Überlingen-Bonndorf", "Telefon 07773 / 4494830", E.email].forEach(function (z, i) { doc.text(z, R, y - 4 + i * 4.5, { align: "right" }); });
    y += 22;
    doc.setTextColor(0); doc.setFont("helvetica", "bold"); doc.setFontSize(15);
    doc.text("Bestellung", L, y);
    doc.setFont("helvetica", "normal"); doc.setFontSize(10);
    doc.text("Datum: " + new Date().toLocaleDateString("de-DE"), R, y, { align: "right" });
    y += 9;
    var feld = function (name, wert) {
      doc.setTextColor(110); doc.text(name, L, y); doc.setTextColor(0);
      doc.text(wert || "", L + 32, y); doc.setDrawColor(200); doc.line(L + 31, y + 1.5, R, y + 1.5); y += 8;
    };
    feld("Name", f.name.value); feld("Telefon", f.telefon.value); feld("Ort / PLZ", f.ort.value); feld("Straße", ""); feld("E-Mail", "");
    y += 4;
    // Tabelle
    var spalten = [L, L + 16, L + 104, L + 128, R];
    var kopf = function () {
      doc.setFillColor(20, 20, 15); doc.rect(L, y - 5, R - L, 7.5, "F");
      doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(9.5);
      doc.text("Menge", spalten[0] + 2, y); doc.text("Sorte", spalten[1] + 2, y); doc.text("Größe", spalten[2] + 2, y);
      doc.text("Einzelpreis", spalten[3] + 22, y, { align: "right" }); doc.text("Summe", R - 2, y, { align: "right" });
      doc.setTextColor(0); doc.setFont("helvetica", "normal"); y += 8;
    };
    kopf();
    var zeile = function (menge, sorte, groesse, preis, summe) {
      if (y > 262) { doc.addPage(); y = 22; kopf(); }
      doc.text(menge, spalten[0] + 2, y); doc.text(doc.splitTextToSize(sorte, 84)[0], spalten[1] + 2, y);
      doc.text(groesse, spalten[2] + 2, y); doc.text(preis, spalten[3] + 22, y, { align: "right" }); doc.text(summe, R - 2, y, { align: "right" });
      doc.setDrawColor(225); doc.line(L, y + 2.5, R, y + 2.5); y += 7.5;
    };
    var schluessel = Object.keys(auswahl);
    var flaschen = 0, ware = 0;
    if (schluessel.length) {
      schluessel.forEach(function (k) {
        var t = k.split("|"), so = finde(t[0]), n = auswahl[k], pr = so.preise[t[1]];
        flaschen += n; ware += n * pr;
        zeile(String(n), so.name + " (" + so.vol + ")", t[1], euro(pr), euro(n * pr));
      });
      var pakete = Math.ceil(flaschen / E.flaschenProPaket), porto = pakete * E.portoProPaket, summe = ware + porto;
      y += 3;
      var sum = function (a, b, fett) { doc.setFont("helvetica", fett ? "bold" : "normal"); doc.text(a, R - 40, y, { align: "right" }); doc.text(b, R - 2, y, { align: "right" }); y += 6; };
      sum("Flaschen", String(flaschen)); sum("Warenwert", euro(ware));
      sum("Porto (" + pakete + (pakete === 1 ? " Paket" : " Pakete") + ")", euro(porto));
      sum("Unverbindliche Summe", euro(summe), true);
      sum("darin enthaltene MwSt. (19 %)", euro(summe * E.mwst / (100 + E.mwst)));
    } else {
      // leerer Bestellschein mit allen Sorten zum Ausfüllen
      SORTEN.forEach(function (so) {
        if (!so.preise) { zeile("____", so.name, "", "auf Anfrage", ""); return; }
        Object.keys(so.preise).forEach(function (g) { zeile("____", so.name + (so.vol ? " (" + so.vol + ")" : ""), g, euro(so.preise[g]), ""); });
      });
    }
    y += 4;
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.5);
    if (f.nachricht.value) { var nz = doc.splitTextToSize("Nachricht: " + f.nachricht.value, R - L); if (y + nz.length * 5 > 270) { doc.addPage(); y = 22; } doc.text(nz, L, y); y += nz.length * 5 + 3; }
    if (y > 245) { doc.addPage(); y = 22; }
    doc.setTextColor(90);
    doc.text(doc.splitTextToSize("Mindestbestellung " + E.mindestFlaschen + " Flaschen. Versand in Paketen zu je bis zu " + E.flaschenProPaket + " Flaschen, Porto " + euro(E.portoProPaket) + " je Paket. Alle Preise inkl. 19 % MwSt. Die Bestätigung zu Verfügbarkeit, Versand oder Abholung erfolgt persönlich. Abgabe nur an Personen ab 18 Jahren.", R - L), L, y);
    y += 18;
    doc.setTextColor(0); doc.setDrawColor(120);
    doc.line(L, y, L + 70, y); doc.line(R - 70, y, R, y);
    doc.setFontSize(8.5); doc.text("Ort, Datum", L, y + 4.5); doc.text("Unterschrift (ich bin mindestens 18 Jahre alt)", R - 70, y + 4.5);
    doc.setFontSize(8); doc.setTextColor(130);
    doc.text("Bitte senden an: " + E.email + " · Telefon 07773 / 4494830 · Michael Waibel, Erpfelweg 5, 88662 Überlingen-Bonndorf", 105, 287, { align: "center" });
    doc.save("Bestellung-Brennerei-Waibel.pdf");
    $("#anfrage-meldung").textContent = "Das PDF ist heruntergeladen. Sie können es ausdrucken oder per E-Mail an " + E.email + " schicken.";
  }
  $("#pdf-knopf").addEventListener("click", function () {
    $("#anfrage-meldung").textContent = "PDF wird erstellt …";
    ladeJsPDF(erstellePDF);
  });

  document.addEventListener("click", function (e) {
    if (e.target.closest(".korb-zu") || e.target.closest(".korb-zu-link")) schliesseKorb();
    if (e.target.closest("#korb-knopf")) oeffneKorb();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && korbOffen) schliesseKorb(); });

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

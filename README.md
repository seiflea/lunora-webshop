# Lunora Nourished – Webshop (Praxisbeispiel Daten- und Informatikrecht)

Fiktiver Webshop für eine App, die Ernährung an die Zyklusphase anpasst. Statische Website,
alle Prozesse (Login, Checkout, Kontakt, Analyse) sind simuliert.

**Live:** https://seiflea.github.io/intune-webshop/

**Tech-Stack:** [Astro](https://astro.build) 5 (statische Seiten) · Tailwind CSS v4 · Schrift „Outfit“ lokal über Fontsource

---

## Was die Website anbietet und tut (Faktenübersicht für die Rechtstexte)

Diese Übersicht beschreibt nur, **was technisch passiert**. Die rechtliche Bewertung und die Rechtstexte
selbst werden eigenständig verfasst (siehe [KI-Verwendung.md](KI-Verwendung.md)).

### Unternehmen & Produkt (fiktiv)

| | |
|---|---|
| Marke / Name | **Lunora Nourished** (Wortmarke), Bildmarke: minimalistische Blume mit vier Blütenblättern in Rosa- und Grüntönen |
| Unternehmen | Lunora Nourished GmbH (fiktiv), Sitz Wien |
| Produkt | App, die zur aktuellen Zyklusphase Lebensmittel, Rezepte und Mikro-/Makronährstoffe vorschlägt; Wochenplaner und Einkaufsliste |
| Zielgruppe | menstruierende Personen, ca. 18–45, ernährungsbewusst |
| Inhalte | Ernährungsempfehlungen, Nährwertangaben und Tagesrichtwerte (Demo-Werte, nicht fachlich geprüft) |
| Vertrieb | ausschließlich digital über den Webshop |

### Geschäftsmodell & Kauf

| Plan | Preis | Laufzeit laut Website |
|---|---|---|
| Basic | 0 € | unbegrenzt, Grundfunktionen |
| Premium Monat | 4,99 € | pro Monat, als „monatlich kündbar“ beworben |
| Premium Jahr | 39,99 € | pro Jahr |

- Preise werden „inkl. USt.“ angezeigt, Kasse zeigt „inkl. 20 % USt. · digitale Lieferung“.
- **Kasse** (`/kasse`): Auswahl Plan, Eingabe **Name** und **E-Mail**, Auswahl **Zahlungsart** (Kreditkarte, PayPal, SEPA-Lastschrift – nur Auswahl, keine Zahlungsdaten), zwei Pflicht-Checkboxen (Platzhalter für Zustimmung zu Lizenzbedingungen und für Hinweis zum Rücktrittsrecht), Button „Zahlungspflichtig bestellen“.
- Nach dem Absenden wird nur eine Bestätigung angezeigt. **Es wird nichts übertragen oder gespeichert.**

### Erhobene bzw. verarbeitete Daten

| Wo | Welche Daten | Was passiert damit |
|---|---|---|
| Anmelden (`/anmelden`) | Vorname | wird im **localStorage** des Browsers gespeichert (`pt-user`), um die Begrüßung anzuzeigen; keine Übertragung, kein Passwort |
| Demo-App (`/app`) | **Zyklustag** (1–28) und daraus abgeleitete **Zyklusphase** | Zyklustag wird im **localStorage** gespeichert (`pt-day`); keine Übertragung |
| Demo-App | Einstellung „Animation pausieren“ | localStorage (`pt-motion`) |
| Demo-App | Merken (Herz) / „Zum Wochenplan“ | nur im geöffneten Tab, wird nicht gespeichert |
| Kasse | Name, E-Mail, gewählter Plan, gewählte Zahlungsart | nur im Formular, keine Übertragung, keine Speicherung |
| Kontakt (`/kontakt`) | Name, E-Mail, Thema (u. a. „Datenschutz-Anfrage“), Nachricht, Pflicht-Checkbox Datenschutzhinweis | nur im Formular, keine Übertragung, keine Speicherung |
| Cookie-Banner (alle Seiten) | Einwilligungsentscheidung (Kategorie „Statistik“ ja/nein) + Zeitstempel | localStorage (`pt-consent`) |

Hinweis: Die Website setzt **keine Cookies im technischen Sinn**, sondern nutzt **localStorage** (ähnliche Funktion, bleibt im Browser bis zur Löschung).

### Cookie-Banner & Analyse

- Erscheint beim ersten Besuch als **modaler Dialog (Overlay)**, jederzeit wieder aufrufbar über „Cookie-Einstellungen“ im Footer. Escape schließt ohne Speichern; der Dialog erscheint dann beim nächsten Seitenaufruf erneut.
- Kategorien: **Notwendig** (immer aktiv) und **Statistik** (optional, standardmäßig aus).
- Buttons gleichwertig gestaltet: „Nur notwendige“, „Auswahl speichern“, „Alle akzeptieren“.
- **Simulierte Web-Analyse:** Nur bei Einwilligung in „Statistik“ wird ein Seitenaufruf in der Browser-Konsole protokolliert. Es wird kein echtes Analyse-Tool geladen und nichts versendet.

### Hosting & Drittanbieter

- Hosting: **GitHub Pages** (GitHub, Inc.). Beim Aufruf verarbeitet der Hoster technisch bedingt Verbindungsdaten (z. B. IP-Adresse).
- Schrift, Bilder und Skripte werden **alle vom eigenen Server** geladen. Es gibt **keine externen Anfragen** (keine Google Fonts, keine CDNs, kein Tracking, keine eingebetteten Videos/Karten). Geprüft im Build-Output.
- Kein Backend, keine Datenbank, kein E-Mail-Versand, keine Zahlungsanbieter-Anbindung.

### Eingesetzte Medien

| Medium | Quelle | Lizenz (laut Quelle) |
|---|---|---|
| 3D-Illustrationen (Lebensmittel, Gerichte, Phasen-Symbole, Icons) | Microsoft Fluent Emoji, github.com/microsoft/fluentui-emoji | MIT, © Microsoft Corporation (Lizenztext: `public/media/emoji/LICENSE-fluentui-emoji.txt`) |
| Schriftart „Outfit“ | Fontsource (`@fontsource-variable/outfit`), Outfit Project Authors | SIL Open Font License 1.1 |
| Logo / Bildmarke | eigene Gestaltung (SVG) | – |
| Texte (Werbetexte, Rezeptnamen, Nährwerte) | erstellt mit KI-Unterstützung, siehe KI-Verwendung.md | – |
| Video „Lunora Nourished in 40 Sekunden“ | automatisierte Bildschirmaufnahme der eigenen Website (Skript `scripts/record-video.mjs`, KI-erstellt), zeigt auch Fluent Emojis und Schrift „Outfit“ | – |
| Sprachspur der Audiodeskription | eigene Sprachaufnahmen der Betreiberin (6 Sätze), geschnitten und lautstärkeangeglichen mit `scripts/make-audio-description.ps1`; Rohaufnahmen liegen nicht im Repo | eigenes Werk |
| Musik (Tonspur des Videos) | von der Betreiberin ausgewählt, Datei `sub_clair-soft-ambient-634887.mp3` | **selbst ergänzen** |

### Barrierefreiheit (technisch umgesetzt)

- Farbkontraste für Text ≥ 4.5:1 (Tokens in `src/styles/global.css` dokumentiert)
- Skip-Link „Zum Inhalt springen“, Landmarks (header/nav/main/footer), korrekte Überschriften
- Sichtbarer Fokus; das Rezeptkarussell unterstützt Pfeiltasten
- Animationen pausierbar, `prefers-reduced-motion` wird respektiert
- Formulare mit Labels, Pflichtfeld-Kennzeichnung und Fehlermeldungen
- Sprache `lang="de"`, responsives Layout bis 320 px
- Lokale Prüfung am 3. Dezember 2026: axe-core meldete auf allen 12 Seiten im getesteten Ausgangszustand 0 Verstöße. Die Tab-Reihenfolge wurde in Chrome bei 1280 und 390 Pixel Breite geprüft. Der Cookie-Bereich wurde in den Seitenfluss verschoben, damit er keine fokussierten Elemente überdeckt.
- Per Tastatur geprüft: Skip-Link, mobiles Menü, Cookie-Einstellungen, Videowiedergabe und -pause, Kontaktformular, Demo-Anmeldung, Zyklusregler, Rezeptkarussell und simulierte Kasse.
- WAVE meldete am 3. Dezember 2026 für alle 12 veröffentlichten Seiten je 0 Fehler und 0 Kontrastfehler. Hinweise: Startseite 17, Demo-App 17, Preise 2, übrige Seiten je 1. Diese Ergebnisse beziehen sich auf den Stand auf GitHub Pages vor den lokalen Änderungen.
- Der Accessibility Tree wurde stichprobenartig geprüft. Eine Prüfung der Sprachausgabe mit einem Screenreader steht aus. Die Ergebnisse belegen keine vollständige WCAG-2.2-AA-Konformität.
- Video: Steuerelemente, kein Autoplay, deutsche Untertitel (`.vtt`), ausklappbare Textbeschreibung und **Audiodeskription** (WCAG 1.2.5): Schalter „Audiodeskription einschalten“ wechselt auf eine Fassung, in der eine Stimme die Handlung beschreibt (Text: `lunora-demo.descriptions.de.vtt`)
- Für das Demo-Video mit Musikspur fehlt eine synchronisierte Audiodeskription (WCAG 2.2, Erfolgskriterium 1.2.5).

### Wo die Rechtstexte hingehören

| Seite | Datei | Platzhalter |
|---|---|---|
| Impressum | `src/pages/impressum.astro` | ganzer Text |
| Datenschutzerklärung | `src/pages/datenschutz.astro` | ganzer Text |
| Lizenzbedingungen | `src/pages/lizenz.astro` | ganzer Text |
| Barrierefreiheitserklärung | `src/pages/barrierefreiheit.astro` | Gliederung als Kommentar vorhanden, Erklärungstext selbst verfassen |
| Quellen & Lizenzen | `src/pages/medien.astro` | Tabelle ergänzen + Begründung |
| Über uns / Marken / Nizza-Klassen | `src/pages/ueber-uns.astro` | Geschichte, 3 Markenformen |
| Kontakt | `src/pages/kontakt.astro` | Kontaktdaten, Checkbox-Text |
| Kasse | `src/pages/kasse.astro` | 2 Checkbox-Texte |
| Cookie-Banner | `src/components/CookieBanner.astro` | Banner-Text |
| Demo-App | `src/pages/app.astro` | Hinweis/Disclaimer unter den Rezepten |

Platzhalter sind auf der Website rosa umrandet und mit „✍️ Platzhalter“ markiert.

---

## Lokal starten

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # Ausgabe in dist/
```

## Struktur

| Pfad | Inhalt |
|---|---|
| `src/pages/` | Eine Datei pro Seite |
| `src/components/` | Header, Footer, Cookie-Banner, Rezept-Karten, Lebensmittel-Kugeln … |
| `src/data/phases.ts` | Demo-Daten: Phasen, Lebensmittel, Nährstoffe, Rezepte |
| `src/data/site.ts` | Firmenname, Navigation |
| `src/styles/global.css` | Farben (nur Rosa/Grün), Schrift, Basis-Stile |
| `public/media/video/` | Demo-Video, Version mit Audiodeskription, Poster, Untertitel und Beschreibungstexte (`scripts/record-video.mjs` und `scripts/make-audio-description.ps1` erzeugen sie neu) |
| `public/media/video/` | Demo-Video, Poster, Untertitel (`scripts/record-video.mjs` erzeugt es neu) |

## Deployment

Jeder Push auf `main` baut die Seite per GitHub Actions und veröffentlicht sie auf GitHub Pages.

## KI-Verwendung

Siehe [KI-Verwendung.md](KI-Verwendung.md).

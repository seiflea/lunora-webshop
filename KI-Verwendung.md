# Dokumentation der KI-Verwendung

Gemäß Vorgabe der LVA-Leitung (TUWEL-Forum „KI-Verwendung beim Praxisbeispiel“, 27.11.2026):
KI darf für die **technischen Teile** verwendet werden; alle **rechtlichen Teile**
(Barrierefreiheitserklärung, Marke, Lizenz, Datenschutz, Impressum, Urheberrechts-Dokumentation)
werden **selbstständig** verfasst. Wörtlich generierte oder übernommene Rechtstexte sind nicht gestattet
(Forum „Praxisbeispiel – Vorlagen“, 01.12.2026).

Verwendete Tools: Claude (Anthropic) über Claude Code sowie ChatGPT (OpenAI) für die Bewegungsmarke.

## Wofür KI verwendet wurde

| Bereich | Umfang der KI-Unterstützung | Eigenleistung |
|---|---|---|
| Ideenfindung Produkt (Aufgabe 0) | Gegenüberstellung von zwei Produktideen, Vorschlag eines Steckbriefs | Auswahl der Idee, finale Festlegung von Produkt, Unternehmen, Geschäftsmodell |
| Technisches Grundgerüst | Projekt-Setup (Astro, Tailwind CSS), Seitenstruktur, Layout, Navigation, Komponenten | Designvorgaben (Referenz-Screenshots, Farbpalette), Review |
| Design & Barrierefreiheit (technisch) | Umsetzung von Farbschema, Kontrastprüfung, Fokus-Stile, Skip-Link, ARIA, Tastaturbedienung, Pausieren von Animationen, axe-Prüfung | Vorgaben, manuelle Prüfung mit WAVE / axe DevTools |
| Dashboard (Demo-App) | Zyklus-Ring mit ziehbarem Marker und Phasen-Auswahl, Lebensmittel-Kugeln mit Animation, Nährstoff-Anzeige, Rezept-Karussell; Auswahl und Download der Fluent-Emoji-3D-Grafiken (MIT-Lizenz) | Vorgaben zu Aufbau und Bildstil |
| Bewegungsmarke | ChatGPT erzeugte die GIF-Animation anhand des bestehenden Blumenlogos | Auswahl der Vorlage und eigener Prompt mit Vorgaben zu Bewegung, Symbolik, Farben und Proportionen |
| Demo-Inhalte | Demo-Datensatz (Phasen, Lebensmittel, Nährwerte, Rezepttitel), kurze Werbe-/Funktionstexte auf Start- und Preisseite | Prüfung/Überarbeitung |
| Gemockte Prozesse | Cookie-Banner-Logik, Mock-Login, Mock-Checkout, Kontaktformular-Validierung (ohne Rechtstexte) | – |
| Logo (SVG) | Umsetzung der Bildmarke nach Vorgabe (minimalistische Blume, nur Rosa- und Grüntöne) | Wird im Rahmen von Aufgabe 3 selbst gestaltet/geprüft |
| Video | Automatisierte Bildschirmaufnahme der Website (Playwright-Skript), Schnitt, Einmischen der Musik (ffmpeg), Untertitel, Videobeschreibung, Audiodeskription (Beschreibungstexte, Skript zum Schneiden/Angleichen der Sprachaufnahmen und Einmischen, Umschalter im Player) | Auswahl der Musik, Lizenzprüfung der Musik, Einsprechen der Audiodeskription |
| Deployment | GitHub-Actions-Workflow für GitHub Pages | – |
| README | Technische Faktenübersicht (welche Daten wo verarbeitet werden, Medien, Hosting) als Grundlage für die selbst verfassten Rechtstexte – ohne rechtliche Bewertung | Rechtliche Bewertung und Texte |

## Wofür KI NICHT verwendet wurde

- Barrierefreiheitserklärung
- Lizenzbedingungen (Nutzungsrechte, verbleibende Rechte, Haftungsbeschränkung)
- Datenschutzerklärung, Texte im Cookie-Banner und Einwilligungstexte in Formularen
- Impressum / Offenlegung
- Markenrecherche, Bedeutung der Marken, Zuordnung der Nizza-Klassen
- Dokumentation der Urheberrechte und Lizenzen der Medien

Diese Inhalte sind auf der Website als „✍️ Platzhalter“ markiert und werden eigenständig verfasst.

## Kurzfassung für das Abgabefeld

> KI (Claude) wurde ausschließlich für technische Teile verwendet: Projekt-Setup, HTML/CSS/JS-Umsetzung,
> responsive Layout, technische Barrierefreiheitsmaßnahmen, gemockte Prozesse (Login, Checkout,
> Kontaktformular, Cookie-Banner), Demo-Daten, die automatisierte Aufnahme und Bearbeitung des Demo-Videos
> sowie GitHub-Pages-Deployment. Das Logo (SVG) hat Claude nach meinen Gestaltungsvorgaben (minimalistische
> Blume, nur Rosa- und Grüntöne) umgesetzt. Die Animation der Bewegungsmarke hat ChatGPT auf Basis dieses
> Logos und meines Prompts zu Bewegungsablauf, Farben und Proportionen erzeugt. Markenkonzept, Bedeutung der
> Marken, Markenrecherche und Nizza-Klassen stammen von mir. Sämtliche rechtlichen Inhalte
> (Barrierefreiheitserklärung, Marken & Nizza-Klassen, Lizenz, Datenschutzerklärung, Impressum,
> Urheberrechts-/Lizenzdokumentation der Medien) wurden selbstständig verfasst.

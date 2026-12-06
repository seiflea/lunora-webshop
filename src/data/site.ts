// Zentrale Angaben zum (fiktiven) Unternehmen.
// ACHTUNG: Name ist ein ARBEITSTITEL. Vor Abgabe Markenrecherche
// (EUIPO eSearch, TMview, Madrid Monitor) selbst durchführen und ggf. ersetzen.
export const site = {
  brand: 'Lunora Nourished',
  tagline: 'Essen im Takt deines Zyklus',
  company: 'Lunora Nourished GmbH (fiktiv)',
  city: 'Wien',
  address: 'Fantasiestraße 3, 1010 Wien, Österreich',
  email: 'kontakt@lunora-nourished.example',
};

/** Pfad inkl. Base-URL (nötig für GitHub Pages unter /<repo>/) */
export const url = (path = '') =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

export const mainNav = [
  { href: '', label: 'Start' },
  { href: 'app', label: 'Demo-App' },
  { href: 'preise', label: 'Preise' },
  { href: 'ueber-uns', label: 'Über uns' },
  { href: 'kontakt', label: 'Kontakt' },
];

export const legalNav = [
  { href: 'impressum', label: 'Impressum' },
  { href: 'datenschutz', label: 'Datenschutz' },
  { href: 'lizenz', label: 'Lizenz' },
  { href: 'barrierefreiheit', label: 'Barrierefreiheit' },
  { href: 'medien', label: 'Quellen & Lizenzen' },
];

// Geschäftsmodell: Freemium + Abo (Preise fiktiv, inkl. USt.)
export const plans = [
  {
    id: 'free',
    name: 'Basic',
    price: '0 €',
    priceCents: 0,
    period: 'für immer',
    renewalNote: '',
    highlight: false,
    features: ['Phasenanzeige', '20 Basis-Rezepte', 'Nährstoff-Übersicht'],
  },
  {
    id: 'monthly',
    name: 'Premium Monat',
    price: '4,99 €',
    priceCents: 499,
    period: 'pro Monat',
    renewalNote: 'Im Abo-Modell monatliche Verlängerung. Kündigung bis zum Ende des laufenden Abrechnungszeitraums über das Konto.',
    highlight: false,
    features: ['Alle 300+ Rezepte', 'Wochenplaner & Einkaufsliste', 'Mikronährstoff-Tracking', 'monatlich kündbar'],
  },
  {
    id: 'yearly',
    name: 'Premium Jahr',
    price: '39,99 €',
    priceCents: 3999,
    period: 'pro Jahr',
    renewalNote: 'Endet nach zwölf Monaten. Ein weiterer Zeitraum muss neu gebucht werden.',
    highlight: true,
    features: ['Alles aus Premium', '19,89 € günstiger als zwölf Monatsabos', 'Export als PDF', 'Endet nach zwölf Monaten'],
  },
] as const;

export const buyerGuides = {
  gprs: {
    href: '/guides/ca168-cs23-gprs-meter-and-ciu/',
    title: 'CA168-CS23: GPRS setup and CIU use',
    description: 'Find the SIM module, power the matching CIU and check the meter balance after a token recharge.',
  },
  troubleshooting: {
    href: '/guides/water-meter-and-ciu-troubleshooting/',
    title: 'Water meter and CIU: first checks',
    description: 'Check a blank CIU, rejected token or reading mismatch, and download a checklist for your support request.',
  },
} as const;

export type BuyerGuideKey = keyof typeof buyerGuides;

export const buyerGuides = {
  gprs: {
    href: '/guides/ca168-cs23-gprs-meter-and-ciu/',
    title: 'CA168-CS23: GPRS setup and CIU use',
    description: 'See the SIM-module layout and CIU power options, then check connection, token entry and the actual recharge result.',
  },
  troubleshooting: {
    href: '/guides/water-meter-and-ciu-troubleshooting/',
    title: 'Water meter and CIU: first checks',
    description: 'Follow the observed symptom and prepare a support record with equipment details, readings, times and units.',
  },
  acceptance: {
    href: '/guides/metering-site-survey-and-pilot-acceptance/',
    title: 'Site survey and pilot acceptance',
    description: 'Record the network, equipment, agreed criteria, test evidence and handover actions in a local checklist.',
  },
} as const;

export type BuyerGuideKey = keyof typeof buyerGuides;

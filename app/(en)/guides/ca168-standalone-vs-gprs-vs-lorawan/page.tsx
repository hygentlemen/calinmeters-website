import Link from 'next/link';
import { MeterSelectionWatch, meterSelectionMetadata } from '@/components/guides/MeterSelectionWatch';
import { Compare, guideLink } from '@/components/solutions/ProjectGuide';

export const metadata = meterSelectionMetadata('network');

const models = [
  {
    id: 'ca168-sts',
    application: 'Standalone keypad for an accessible rental unit',
    check: 'Choose the 80 A or 100 A maximum rating. The tenant can enter a valid 20-digit STS token on the built-in keypad even when the mobile signal drops.',
  },
  {
    id: 'ca168-gprs',
    application: 'GPRS for sites spread across different locations',
    check: 'The standard maximum is 60 A, with 80 A and 100 A options. Specify the module when ordering and test the intended operator’s SIM inside the meter enclosure.',
  },
  {
    id: 'ca168-lorawan',
    application: 'LoRaWAN for a group of buildings within gateway coverage',
    check: 'Choose a 60 A or 80 A maximum rating and allow space on a 35 mm DIN rail. If the meter is locked away, specify a compatible indoor Customer Interface Unit (CIU).',
  },
];

const questions = [
  {
    question: 'Can residents buy credit during a mobile outage?',
    answer: <>A resident can enter a valid token already issued for that meter. Buying another token depends on the available <Link href="/solutions/sts-vending-system-api/#transaction-flow" className={guideLink}>payment and STS vending channels</Link>. Test both steps in your pilot.</>,
  },
  {
    question: 'How many LoRaWAN gateways should I include in the quote?',
    answer: 'Start with a site map, proposed gateway locations, building heights and the reading interval. Check reception at the most distant meter and inside closed cabinets. The meter count alone cannot tell you how many gateways will cover the site.',
  },
  {
    question: 'What if the mobile operator is retiring 2G?',
    answer: 'Ask for a compatible cellular module before ordering the CA168-CS23. Its datasheet lists a 4G option. Confirm the local network bands and platform compatibility, then test a sample with the intended SIM.',
  },
];

export default function NetworkSelectionPage() {
  return (
    <MeterSelectionWatch
      id="network"
      breadcrumb="CA168 network options"
      summary="Choose a standalone CA168-L01 for local token entry. For remote readings, consider a GPRS-equipped CA168-CS23 at scattered sites or a CA168-S-NS06 with a shared LoRaWAN gateway for nearby buildings."
      compareLabel="Compare network costs"
      compareTitle="How will readings reach your office?"
      modelsTitle="Three single-phase CA168 models for a 230 V supply"
      models={models}
      questions={questions}
      inquiry={{
        topic: 'CA168 standalone, GPRS and LoRaWAN meter selection',
        label: 'Request a CA168 project quote',
        description: 'Send the country, site layout, meter count per location, maximum current and reading interval. Include the mobile networks available and any existing gateways or metering platform.',
      }}
    >
      <p className="max-w-4xl">If staff can collect readings on site, a standalone meter may meet the brief. If the office needs daily readings, compare the cost of a data plan at each meter with the cost of installing and operating shared gateways.</p>
      <Compare headings={['Reading method', 'Include in the budget', 'Test before rollout']} rows={[
        ['Standalone', 'Staff time and travel for each round of meter readings.', 'Have staff collect readings at the planned interval and match each meter number to a tenant account.'],
        ['GPRS', 'A cellular module and SIM data plan for each connected meter.', 'Confirm local 2G service with the operator. Check that readings from a closed cabinet reach the platform.'],
        ['LoRaWAN', 'Gateways, mounting, power and a data connection from each gateway to the platform.', 'Confirm the local frequency plan and check that readings from the edge of the site arrive on schedule.'],
      ]} />
      <p className="max-w-4xl"><strong className="text-slate-950">For a fair cost comparison,</strong> ask suppliers to separate installation costs from monthly charges and price the same reading interval for each option.</p>
    </MeterSelectionWatch>
  );
}

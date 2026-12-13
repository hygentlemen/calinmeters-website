import { MeterSelectionWatch, meterSelectionMetadata } from '@/components/guides/MeterSelectionWatch';
import { Compare } from '@/components/solutions/ProjectGuide';

export const metadata = meterSelectionMetadata('phase');

const models = [
  {
    id: 'ca168-sts',
    application: 'Single-phase service with local STS top-ups',
    check: 'Choose the 80 A or 100 A maximum option for each connection. Include the required rating and quantity on separate lines in your request.',
  },
  {
    id: 'ca368-sts',
    application: 'Three-phase, four-wire service with local STS top-ups',
    check: 'This direct-connected keypad model has a 10 A basic current and 100 A maximum per phase. Consider it when staff can collect readings on site.',
  },
  {
    id: 'ca368-gprs',
    application: 'Three-phase, four-wire service with remote readings',
    check: 'The WS23 shown in the video supports direct connection up to 100 A per phase. For GPRS, confirm local 2G service, module availability and coverage at the meter.',
  },
  {
    id: 'ct-meter',
    application: 'Three-phase service with external current transformers (CTs)',
    check: 'The 1 A basic and 10 A maximum ratings refer to the meter’s CT input. Send the CT ratio and secondary rating for review. Confirm STS prepayment and external load control for the proposed configuration.',
  },
];

const questions = [
  {
    question: 'Can I order one meter type for every shop in a building?',
    answer: 'Check the supply at each billing point. A building may have a three-phase main supply and individual shops with single-phase connections. Group the order by phase count, voltage and maximum current at each meter.',
  },
  {
    question: 'Does a 100 A rating make the CA168-L01 and CA368-WS23 interchangeable?',
    answer: 'No. A 100 A CA168-L01 measures a single-phase supply. The CA368-WS23 measures a three-phase, four-wire supply with a limit of 100 A per phase. Match the service type first, then compare the current ratings.',
  },
  {
    question: 'What if the design specifies 125 A per phase?',
    answer: 'That exceeds the 100 A direct-connection limit of both CA368 models above. Ask your project engineer for the approved metering arrangement. For CT metering, include the transformer ratio, secondary current, accuracy class and any requirement to disconnect the load when prepaid credit runs out.',
  },
];

export default function PhaseSelectionPage() {
  return (
    <MeterSelectionWatch
      id="phase"
      breadcrumb="Single-phase vs. three-phase"
      summary="Check the incoming supply at each billing point. For 230 V single-phase service, start with the CA168-L01. For three-phase, four-wire service, compare the required current per phase with the CA368-WS23 limit of 100 A."
      compareLabel="Compare supply ratings"
      compareTitle="Which supply does each shop have?"
      modelsTitle="Direct-connected meters and a CT option for review"
      models={models}
      questions={questions}
      inquiry={{
        topic: 'CA168 and CA368 selection by supply phase and current rating',
        label: 'Request a meter recommendation',
        description: 'Send your country, voltage, phase and wire count, maximum current per phase and quantity for each type of connection. For CT metering, include the transformer ratio and secondary rating.',
      }}
    >
      <p className="max-w-4xl">Two shops on the same street can have different supplies. Use the service details from the utility or project engineer to compare these two direct-connected meters.</p>
      <Compare headings={['Service detail', 'CA168-L01', 'CA368-WS23']} rows={[
        ['Incoming supply', 'Single phase', 'Three phase, four wire'],
        ['Nominal voltage', '230 V', '3 × 230/240 V'],
        ['Basic current', '5 A', '10 A'],
        ['Maximum current', '80 A or 100 A, depending on the version ordered', '100 A per phase'],
        ['Example order', 'For a 230 V single-phase shop requiring 90 A, specify the 100 A version.', 'For a three-phase shop requiring 90 A per phase, the WS23 is within its current rating.'],
      ]} />
      <p className="max-w-4xl">If the project specifies current transformers, compare the transformer secondary rating with the meter input. The primary current flows through the transformer and the meter measures the secondary current.</p>
    </MeterSelectionWatch>
  );
}

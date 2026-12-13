import { ProductPdfLink } from '@/components/catalog/ProductPdfLink';
import Link from 'next/link';
import Image from '@/components/StaticImage';
import { Compare, GuideSection, Model, ProcessFlow, guideLink } from './ProjectGuide';

const waterPaths = [
  {
    task: 'Buy credit',
    owner: 'The payment provider and water operator match a payment reference to a meter account.',
    steps: ['Payment provider', 'Vending system', 'Customer receives token'],
  },
  {
    task: 'Load credit',
    owner: 'The resident enters the 20 digits locally. A split keypad needs a working link to its meter.',
    steps: ['STS token', 'Keypad or paired CIU', 'Meter verifies credit'],
  },
  {
    task: 'Collect readings',
    owner: 'The network operator connects the gateway to the server. The water operator checks the readings.',
    steps: ['LoRaWAN meter', 'Gateway and backhaul', 'Network server', 'Meter platform'],
  },
];

const equipment = [
  {
    name: 'Customer Interface Unit',
    image: '/images/products/ciu/ciu.png',
    text: 'Choose a CIU when residents cannot reach the meter keypad. Check compatibility and test the link from inside the home with the meter box closed.',
  },
  {
    id: 'gateway',
    name: 'LoRaWAN gateway',
    image: '/images/products/gateway/gateway.png',
    text: 'Use a gateway for a group of LoRaWAN meters. The CAL-025 supports Ethernet, Wi-Fi or LTE backhaul. Confirm the frequency plan, power and mounting location.',
    file: '/specs/gateway/CAL-025.pdf',
    label: 'CAL-025 gateway',
  },
  {
    id: 'dcu',
    name: 'Data Concentrator Unit',
    image: '/images/products/dcu/dcu.png',
    text: 'Consider a DCU for a compatible meter network that needs a concentrator. Check the meter protocol and upstream interface before specifying a DCU in place of a gateway.',
    file: '/specs/dcu/CAL-II03.pdf',
    label: 'CAL-II03 DCU',
  },
];

export function WaterProject() {
  return <>
    <GuideSection id="water-paths" title="How does a LoRaWAN prepaid water metering system work?">
      <div className="divide-y divide-slate-200">
        {waterPaths.map(path => <div key={path.task} className="grid items-center gap-4 py-5 first:pt-0 last:pb-0 lg:grid-cols-[1fr_2fr] lg:gap-10">
          <div>
            <h3 className="text-lg font-bold text-slate-950">{path.task}</h3>
            <p className="mt-1 text-sm leading-6">{path.owner}</p>
          </div>
          <ProcessFlow label={path.task} steps={path.steps} />
        </div>)}
      </div>
      <p className="max-w-4xl">An operator can collect readings once a day and still let residents load a valid token locally between reports. For remote credit delivery or valve operation, agree how quickly a command must arrive and how the platform will confirm the result.</p>
    </GuideSection>

    <GuideSection id="connectivity" title="When do you need a CIU, a gateway or a DCU?">
      <div className="grid gap-8 md:grid-cols-3">
        {equipment.map(item => <article key={item.name} className="flex flex-col items-start">
          <Image src={item.image} alt={item.name} width={160} className="mb-4 h-32 w-32 self-center object-contain md:h-40 md:w-40" />
          <h3 className="text-lg font-bold text-slate-950">{item.name}</h3>
          <p className="mb-3 mt-2">{item.text}</p>
          {item.file && <ProductPdfLink href={item.file} label={item.label + ' (PDF)'} productId={item.id} productName={item.name} />}
        </article>)}
      </div>
      <h3 className="pt-3 text-xl font-bold text-slate-950">Do you need a SIM in every water meter?</h3>
      <Compare headings={['Connection', 'SIM and network needs', 'What to verify on site']} rows={[
        ['Local recharge', 'No SIM is needed to enter a valid token. Online purchases depend on the payment and vending services.', 'Check access to the keypad or CIU and plan how residents receive their tokens.'],
        ['Shared LoRaWAN gateway', 'Meters share a radio network. Cellular backhaul uses a data plan at the gateway. A wired uplink can use an existing connection.', 'Survey meter pits, metal lids, basements and distant blocks. Verify the readings at the target interval.'],
        ['Cellular meter', 'Each directly connected cellular meter generally needs its own SIM or subscription.', 'Confirm the available mobile network, signal at each meter, data cost and battery impact.'],
        ['Existing billing platform', 'The billing interface can sit above either network. Its software connection is a separate decision.', <>Map account IDs, reading timestamps and payment references. Review the <Link href="/solutions/sts-vending-system-api/#integration" className={guideLink}>vending interface</Link> with the platform owner.</>],
      ]} />
    </GuideSection>

    <GuideSection id="water-meters" title="Choose the meter for the pipe and flow range">
      <p className="max-w-4xl">Compare the <Link href="/products/sts-prepaid-water-meter/" className={guideLink}>STS prepaid water meter range</Link> by pipe size, operating pressure, low flow and peak demand. Then confirm the radio, firmware, reporting schedule and compatible keypad or CIU for the selected configuration.</p>
      <Compare headings={['Application', 'Model to review', 'Selection criteria']} rows={[
        ['Residential branches', <Model key="plastic" id="water-multi-jet-plastic" variant="plastic" />, 'Multi-jet measurement for DN15, DN20 and DN25 connections where initial cost matters.'],
        ['Metal body or larger pipe', <Model key="brass" id="water-multi-jet-brass" variant="brass" />, 'Multi-jet measurement with sizes from DN15 to DN50. Check the required flow at each size.'],
        ['Wider flow range', <Model key="ultrasonic" id="water-ultrasonic" variant="ultrasonic" />, 'DN15, DN20 and DN25 with an R250 range ratio and no moving measuring parts.'],
      ]} />
      <p className="max-w-4xl"><strong>Specify both valve functions.</strong> A non-return valve prevents backflow. The credit-control valve manages supply under the operator’s policy. Specify its material, low-credit behaviour and restoration procedure separately.</p>
    </GuideSection>

    <GuideSection id="water-pilot" title="How to plan a pilot for a 1,000-home estate">
      <p className="max-w-4xl">Consider a proposed estate with street-level boxes, underground pits and apartment blocks. A household count helps estimate the number of meters. The gateway count depends on measurements in each type of location.</p>
      <ol className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {[
          ['Map the connections', 'Group locations by pipe size, enclosure and building. Mark possible gateway sites with power and an available backhaul connection.'],
          ['Select representative homes', 'Include a nearby meter, a covered pit and a distant block. Record signal conditions and missed reports with covers in their normal position.'],
          ['Test a day of service', 'Set a reporting deadline. Compare received readings with the expected list. Test a purchase, a delayed report and the agreed valve response, recording the time of each event.'],
          ['Prepare the rollout estimate', 'List meters by size, CIUs by access need and gateways by tested coverage. Identify untested areas, recurring connectivity fees and the person responsible for each exception.'],
        ].map(([title, text], i) => <li key={title} className="border-l-2 border-primary-200 pl-5">
          <h3 className="font-bold text-slate-950">{i + 1}. {title}</h3>
          <p className="mt-1">{text}</p>
        </li>)}
      </ol>
      <p className="max-w-4xl rounded-lg bg-primary-50 px-5 py-4"><strong>Example reconciliation record.</strong> Keep the location, account, meter ID, payment reference, token status, balance, reading time and valve feedback together. Record missing feedback as unconfirmed until checked.</p>
    </GuideSection>
  </>;
}

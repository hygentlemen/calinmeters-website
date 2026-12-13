import Link from 'next/link';
import Image from '@/components/StaticImage';
import { BuyerInquiryLink } from '@/components/catalog/BuyerInquiryLink';
import type { SolutionPageData } from '@/data/solutions';
import { Compare, GuideSection, Model, guideLink } from './ProjectGuide';

export function MiniGridSelection({ inquiry }: Pick<SolutionPageData, 'inquiry'>) {
  return <>
    <GuideSection id="meter-selection" title="Which prepaid meters fit your mini-grid?">
      <p className="max-w-4xl">Group the connections by phase and maximum load. Where coverage is unreliable, a local keypad allows an already issued token to be loaded while offline. Plan how customers will buy new credit during an outage.</p>
      <Compare headings={['Connection', 'Meter shortlist', 'Confirm for the pilot']} rows={[
        ['Single-phase homes', <>Choose <Model id="ca168-sts" /> for keypad entry or <Model id="ca168-gprs" /> for cellular reading.</>, 'Check maximum current, keypad access and local network coverage at the meter.'],
        ['Locked cabinets', <>Consider <Model id="ca168-lorawan" /> for a DIN rail with an indoor CIU and shared LoRaWAN gateway.</>, 'Test the household keypad link and the meter-to-gateway link separately.'],
        ['Three-phase shops and workshops', <>Compare standalone <Model id="ca368-sts" /> and cellular <Model id="ca368-gprs" />.</>, 'Check the supply rating and whether the operator needs remote readings.'],
        ['Transformer-operated loads', <>Review the current transformer (CT) requirements for <Model id="ct-meter" />.</>, 'Define the CT ratio, metering purpose and external load-control requirements.'],
      ]} />
    </GuideSection>
    <GuideSection id="platform" title="Run a trial sale on the vending platform">
      <div className="grid items-center gap-7 lg:grid-cols-[1.5fr_1fr]">
        <figure>
          <Image src="/images/projects/meter-platform.png" alt="Metering platform dashboard with token, remote-operation and reporting navigation" width={1200} sizes="(min-width: 1280px) 700px, (min-width: 1024px) 54vw, 92vw" className="h-auto w-full rounded-xl border border-slate-200" />
          <figcaption className="mt-3 text-sm text-slate-600">Example dashboard for token records, remote operations and reporting.</figcaption>
        </figure>
        <div className="space-y-5">
          <p>Register a sample meter, buy credit through the proposed payment channel and check the balance after loading. Then match the payment reference to the token record and meter account.</p>
          <p>Already using a billing app? Review the <Link href="/solutions/sts-vending-system-api/" className={guideLink}>STS vending API and mobile money workflow</Link>.</p>
        </div>
      </div>
      <BuyerInquiryLink {...inquiry} />
    </GuideSection>
  </>;
}

export function ManufacturingSelection() {
  return <GuideSection id="responsibilities" title="Which operations will your factory take on?">
    <p className="max-w-4xl">For three-phase STS meters, start with the standalone <Model id="ca368-sts" /> or the cellular <Model id="ca368-gprs" />. Tell us which design you want to assemble and which checks your factory already performs. The sample review establishes the available supply format for that configuration.</p>
    <Compare headings={['Supply format', 'Define with CalinMeters', 'Confirm at your facility']} rows={[
      ['OEM finished meters', 'Agree the finished configuration, branding, packaging, inspection records and batch identification.', 'Approve the reference sample and define incoming inspection, destination approvals and service coverage.'],
      ['SKD assemblies', 'List the preassembled parts, assembly drawings, test fixtures and checks completed before shipment.', 'Assign the remaining assembly, calibration, functional checks and final release to named teams.'],
      ['CKD components', 'Agree the component list, approved local substitutions, engineering change process and production test plan.', 'Identify local suppliers, line equipment, operator training, traceability records and responsibility for rejected components.'],
    ]} />
    <p>Review the <a href="#factory-quality-flow" className={guideLink}>factory inspection sequence</a> and <a href="#documentation" className={guideLink}>model-specific documents</a> before releasing a batch. Check how a new assembly location, firmware revision or brand affects the documentation needed at destination.</p>
  </GuideSection>;
}

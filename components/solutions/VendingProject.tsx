import Link from 'next/link';
import { BuyerInquiryLink } from '@/components/catalog/BuyerInquiryLink';
import { Compare, GuideSection, Model, ProcessFlow, guideLink } from './ProjectGuide';

export function VendingProject() {
  return <>
    <GuideSection id="transaction-flow" title="What happens between a mobile money payment and a meter top-up?">
      <ProcessFlow label="Example prepaid electricity transaction" steps={[
        'Payment confirmed', 'STS token issued', 'Token delivered', 'Meter accepts credit', 'Operator reconciles',
      ]} />
      <p className="max-w-4xl">A payment receipt proves the customer paid. To confirm that the meter received credit, check the meter display or an available device acknowledgement. Keep these events separate so a support team can locate a missing top-up.</p>
      <div className="grid gap-6 border-l-4 border-primary-600 bg-slate-50 px-5 py-6 sm:px-8 lg:grid-cols-2">
        <div>
          <h3 className="text-lg font-bold text-slate-950">If the connection drops</h3>
          <p className="mt-2">A customer who already has a valid 20-digit STS token can enter it on the keypad or paired Customer Interface Unit (CIU). Buying a new token online needs the payment and vending systems to communicate. Remote delivery also needs a compatible, reachable meter.</p>
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-950">If the app receives a payment twice</h3>
          <p className="mt-2">Look up the original payment reference before requesting credit again. If vending succeeded but the delivery message failed, recover the original transaction and follow the operator’s resend process. Test that a repeated payment notification creates only one sale.</p>
        </div>
      </div>
    </GuideSection>

    <GuideSection id="integration" title="Where should your billing software connect?">
      <p className="max-w-4xl">If you already issue STS tokens, start with a sample meter and your current vending provider. If your app only collects payment, identify the vending service that will issue credit. A request to read meters directly on your own server needs a separate protocol and hosting review.</p>
      <Compare headings={['Responsible team', 'Interface to agree', 'Evidence for the pilot']} rows={[
        ['Payment provider', 'Confirm the transaction ID, amount, currency and settlement status. Agree how delayed confirmations and reversals arrive.', 'Trace a successful payment and a delayed or repeated notification to the correct account.'],
        ['Vending operator', 'Register each meter, assign the tariff and agree responsibility for STS keys, token generation and transaction lookup.', 'Verify that one confirmed payment produces the correct token for the intended test meter.'],
        ['App integrator', 'Map the billing account to the meter ID. Agree authentication, permissions, timeout handling and the customer delivery channel.', 'Show a customer receipt, the delivery record and a recovery path when the app loses its connection.'],
        ['Meter and platform teams', 'Check firmware, local entry, available remote commands and the status data the platform can return.', 'Compare local credit before and after loading. If remote operation is required, verify the result and delay independently.'],
      ]} />
      <div className="grid gap-4 bg-primary-50 p-5 sm:rounded-xl sm:p-7 lg:grid-cols-[1fr_2fr]">
        <h3 className="font-bold text-primary-900">Example transaction record for a pilot</h3>
        <div className="space-y-2">
          <p className="font-mono text-sm leading-6 text-slate-900">Payment P01 · Meter M01 · Payment confirmed · Token issued · Delivery pending · Meter acceptance unknown</p>
          <p className="text-sm leading-6">These are illustrative tracking fields. Confirm the actual API, response codes and test access with the platform owners. Keep live keys and customer credentials out of an inquiry.</p>
        </div>
      </div>
    </GuideSection>

    <GuideSection id="tenant-billing" title="Prepaid tenant billing for apartments and shops">
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
        <div className="space-y-4">
          <p>Give each tenant account a dated link to its meter. At move-out, record the final reading and remaining credit, agree the balance adjustment and close the old account before assigning a new occupant.</p>
          <p>Keep lifts, pumps and corridor lighting on identifiable common-area accounts. Reconcile the building supply against tenant readings and common loads over the same time period. Credit purchased during the month may carry into the next one.</p>
        </div>
        <div className="space-y-4">
          <p>For single-phase apartments, compare the keypad <Model id="ca168-sts" /> with the cellular <Model id="ca168-gprs" />. For three-phase shops, review the standalone <Model id="ca368-sts" /> and cellular <Model id="ca368-gprs" /> against the service rating.</p>
          <BuyerInquiryLink buyer="property" category="electricity" topic="Tenant submetering and prepaid billing for apartments or shops" label="Discuss tenant billing" />
        </div>
      </div>
    </GuideSection>

    <GuideSection id="pilot-costs" title="What should a sample and a rollout quote include?">
      <p className="max-w-4xl">Start with the smallest set of meters that covers the intended configurations. Before ordering, agree which documents, test accounts and simulated transactions are available, who can use them and when testing can begin.</p>
      <Compare headings={['Budget item', 'Request for the pilot', 'Check before a bulk order']} rows={[
        ['Equipment and logistics', 'Ask the supplier to itemise sample meters, CIUs, communication modules, gateways and sample freight.', 'Request prices by configuration and batch quantity, minimum order quantities, spare units, delivery terms and freight.'],
        ['Setup and training', 'Ask the integrator and platform provider to separate interface development, test access, configuration and commissioning.', 'Agree who handles meter registration, testing, field training and support, and which setup charges carry over.'],
        ['Operating costs', 'Check with the platform, network and payment providers for hosting, data plans and transaction fees.', 'Compare recurring charges at your expected meter count and purchase frequency. Include maintenance and support.'],
      ]} />
      <div className="max-w-4xl">
        <h3 className="font-bold text-slate-950">Example request for a sample</h3>
        <blockquote className="mt-3 border-l-2 border-primary-300 pl-5">
          We operate a billing app in [country] using [payment provider]. Please quote one single-phase test meter and a separate batch of [quantity]. We need to test token issuance, local recharge and payment retries. Can we review the API requirements and test access before placing the sample order?
        </blockquote>
      </div>
      <p>For sites with limited coverage, compare <Link className={guideLink} href="/solutions/solar-mini-grid-metering/#meter-selection">mini-grid meter options</Link>. For water projects, review the <Link className={guideLink} href="/solutions/lorawan-prepaid-water-metering/#water-paths">water recharge and reading paths</Link>.</p>
    </GuideSection>
  </>;
}

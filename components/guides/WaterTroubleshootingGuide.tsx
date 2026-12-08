import Link from 'next/link';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { site } from '@/lib/site';

const symptoms = [
  {
    id: 'blank-ciu',
    title: 'The CIU screen is blank',
    checks: [
      'Identify the CIU model and the power supply specified for it. Check accessible power connections and, where the CIU has user-replaceable batteries, the indicated battery orientation and condition.',
      'Record whether the screen remains blank or briefly lights up. Photograph any visible indicator or message; note when the problem started.',
      'If the meter has its own accessible display, record what it shows separately. A blank CIU screen alone does not establish whether the meter is measuring or supplying water.',
    ],
    next: 'If the approved power checks do not restore the display, ask the supplier to arrange a model-specific inspection. Do not open a sealed meter or connect an unapproved power source.',
  },
  {
    id: 'ciu-communication',
    title: 'The CIU is on but cannot communicate with the meter',
    checks: [
      'Compare the meter and CIU identifiers with the installation record. Confirm that this CIU is assigned to this meter; a label alone does not verify the current pairing.',
      'Record the installed link type, such as RF, PLC or cable, and any recent change to location, wiring or power. Check only connections intended to be accessible to the user.',
      'Keep the CIU-to-meter link separate from the gateway or cellular link to the backend. Record the local display and the backend’s last successful update independently.',
    ],
    next: 'Give the identifiers, link type and exact display message to the project technician. Pairing changes or a comparison with another CIU require the correct model procedure; this symptom alone does not identify a failed component.',
  },
  {
    id: 'token-rejected',
    title: 'A recharge token is rejected',
    checks: [
      'Copy the displayed message exactly before trying another action. Do not assume that a message or error number has the same meaning on another model or firmware version.',
      'Check that the receipt is for the intended meter and compare every entered digit, including leading zeros. Record whether the token was entered before and whether any earlier attempt changed the local balance.',
      'Keep the transaction reference, time and outcome. Tell the operator about any recent meter replacement or configuration change, without sharing keys or technical tokens.',
    ],
    next: 'Ask the vending operator or supplier to check the transaction and the applicable meter configuration. Generating a receipt does not confirm that the physical meter accepted the credit. Do not use reset or key-change codes from an unrelated manual.',
  },
  {
    id: 'reading-mismatch',
    title: 'The local reading or balance differs from the backend',
    checks: [
      'Confirm that both records refer to the same meter. Record the local observation time, backend measurement time and, if available, server receipt time, including the time zone.',
      'Compare the same quantity and unit: cumulative volume, remaining volume credit and monetary balance are different values. Where a mechanical register is fitted, record it separately from the electronic reading.',
      'Ask which reporting interval applies to this installation. A daily snapshot, delayed upload or missing report is not a live reading; missing data is not zero consumption.',
    ],
    next: 'Send the time-aligned readings and the last successful report to support. A delayed backend value alone does not establish a metering, billing or valve fault.',
  },
  {
    id: 'balance-and-flow',
    title: 'Credit and water supply do not behave as expected',
    checks: [
      'Record the current local balance and its unit, the displayed message, the local cumulative reading and the observed supply condition at the same time.',
      'Have the operator confirm the configured billing mode and any agreed overdraft, emergency-credit or maintenance setting. These are project-specific; do not infer the local balance from the date of the last purchase.',
      'If there is credit but no water, ask the project technician to distinguish a supply interruption from a meter or valve issue. If water continues after credit is exhausted, record the actual condition before settings are changed.',
    ],
    next: 'Arrange an authorized inspection when the behavior does not match the agreed configuration. Negative credit or continued flow is a symptom to investigate, not a diagnosis or permission to change billing settings.',
  },
  {
    id: 'valve-result',
    title: 'A valve command and the observed water flow disagree',
    checks: [
      'Record the command reference, requested action, timestamp and the exact status shown by the platform. Distinguish a task being created or accepted from a reported execution result.',
      'Record any available meter feedback and its timestamp separately from the command status. Not every configuration provides the same feedback or updates it at the same interval.',
      'Have the project technician verify the physical supply condition using the agreed site procedure. Compare observations from the same time period and account for delayed reports.',
    ],
    next: 'Preserve the evidence and ask the technician to investigate. Do not force the valve, dismantle the meter or clear event logs as a first check. A dashboard status alone does not prove that the valve is physically sealed.',
  },
] as const;

const recordItems = [
  ['Equipment', 'Full meter model and size, CIU model if fitted, hardware/firmware version if known, and installation date. Keep equipment identifiers in your private support record.'],
  ['Symptom and timing', 'Exact display text, first occurrence, time zone, whether the issue is continuous, and any recent installation or configuration change.'],
  ['Local observations', 'Display photographs, local balance with its unit, cumulative reading, available battery indication and observed supply condition. Note the time of each observation.'],
  ['System evidence', 'Last measurement and server receipt times, reporting interval if known, gateway status, and relevant transaction or command references and results.'],
  ['Actions and follow-up', 'What has already been tried, who performed it, the before/after readings, what remains unknown and the next agreed check.'],
] as const;

export function WaterTroubleshootingGuide() {
  return (
    <main className="bg-white">
      <section className="border-b border-slate-200 bg-gradient-to-br from-slate-50 via-white to-primary-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Breadcrumbs items={[
            { label: 'Home', href: '/' },
            { label: 'Prepaid water meters', href: '/products/sts-prepaid-water-meter/' },
            { label: 'Water meter and CIU first checks' },
          ]} />
          <div className="mt-8 max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-700">Installation support guide</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">Water meter and CIU: first checks</h1>
            <p className="mt-6 text-lg leading-8 text-slate-700">Start with the symptom, preserve the readings, and separate a local meter issue from a communication or reporting issue. Use these checks to prepare a useful support record for your supplier or project technician.</p>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">For prepaid water-meter installations and their compatible customer interface units (CIUs). Power supplies, display messages, billing settings and control procedures depend on the exact model, firmware and project configuration.</p>
          </div>
          <nav aria-label="On this guide" className="mt-7 flex flex-wrap gap-3 text-sm font-semibold">
            <a className="inline-flex min-h-11 items-center rounded-lg bg-primary-700 px-4 py-2 text-white hover:bg-primary-800" href="#symptoms">Find your symptom</a>
            <a className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-primary-800 hover:bg-primary-50" href="#support-record">Prepare a support record</a>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <section aria-labelledby="before-checks-heading" className="rounded-2xl border border-primary-100 bg-primary-50 p-6 sm:p-8">
          <h2 id="before-checks-heading" className="text-2xl font-bold text-slate-950">Record the condition before changing it</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div><h3 className="font-semibold text-primary-900">1. Identify the equipment</h3><p className="mt-2 text-sm leading-7 text-slate-700">Use the full meter and CIU model, not just the product-family name. Have the matching manual and installation record available.</p></div>
            <div><h3 className="font-semibold text-primary-900">2. Keep the original evidence</h3><p className="mt-2 text-sm leading-7 text-slate-700">Capture display messages, readings and times before resets, replacement, configuration changes or further control commands.</p></div>
            <div><h3 className="font-semibold text-primary-900">3. Use the right procedure</h3><p className="mt-2 text-sm leading-7 text-slate-700">This guide collects evidence; it does not determine the failed part. Leave sealed equipment, electrical terminals and valve tests to authorized technicians.</p></div>
          </div>
        </section>

        <section id="symptoms" className="scroll-mt-24 py-14" aria-labelledby="symptoms-heading">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-700">Choose the observed problem</p>
          <h2 id="symptoms-heading" className="mt-2 text-3xl font-bold text-slate-950">What is happening at the installation?</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-600">Open the matching symptom below. Write down what is observed and what is still unknown; do not treat a possible cause as a confirmed diagnosis.</p>
          <div className="mt-7 space-y-4">
            {symptoms.map((symptom, index) => (
              <details key={symptom.id} id={symptom.id} className="group scroll-mt-24 rounded-xl border border-slate-200 bg-white open:border-primary-200 open:bg-slate-50">
                <summary className="cursor-pointer px-5 py-5 text-base font-semibold leading-7 text-slate-950 marker:text-primary-700 sm:text-lg">
                  <span className="ml-1">{index + 1}. {symptom.title}</span>
                </summary>
                <div className="border-t border-slate-200 px-5 pb-6 pt-5 sm:px-7">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-primary-800">Check and record</h3>
                  <ol className="mt-3 list-decimal space-y-3 pl-5 text-sm leading-7 text-slate-700">
                    {symptom.checks.map((check) => <li key={check} className="pl-1">{check}</li>)}
                  </ol>
                  <div className="mt-5 rounded-lg border border-primary-100 bg-white p-4">
                    <h3 className="font-semibold text-slate-950">Next step</h3>
                    <p className="mt-2 text-sm leading-7 text-slate-700">{symptom.next}</p>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </section>

        <section id="support-record" className="scroll-mt-24 border-t border-slate-200 py-14" aria-labelledby="support-record-heading">
          <div className="grid gap-8 lg:grid-cols-[1fr_0.45fr] lg:items-start">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-700">A clear handover to support</p>
              <h2 id="support-record-heading" className="mt-2 text-3xl font-bold text-slate-950">One record, with times and units</h2>
              <p className="mt-4 leading-7 text-slate-600">Use the blank CSV checklist in a spreadsheet or keep the same fields in your service record. Leave unavailable values marked “unknown”; do not substitute zero.</p>
              <dl className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200">
                {recordItems.map(([label, description]) => (
                  <div key={label} className="grid gap-2 px-5 py-5 sm:grid-cols-[0.3fr_0.7fr]">
                    <dt className="font-semibold text-slate-950">{label}</dt>
                    <dd className="text-sm leading-7 text-slate-600">{description}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <aside className="rounded-xl bg-slate-950 p-6 text-white lg:mt-8">
              <h3 className="text-xl font-bold">Blank support checklist</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">A plain CSV file with no customer details. Fill it locally; this page does not upload your completed record.</p>
              <a href="/downloads/water-meter-support-record.csv" download className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-white px-4 py-3 text-center text-sm font-semibold text-primary-800 hover:bg-primary-50">Download blank checklist (CSV)</a>
              <p className="mt-5 text-sm leading-7 text-slate-300">Keep completed records private. Share only the necessary identifiers through your agreed support channel. Omit passwords, keys, full recharge tokens and unrelated customer information.</p>
            </aside>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8" aria-labelledby="support-next-heading">
          <h2 id="support-next-heading" className="text-2xl font-bold text-slate-950">Agree the next check and confirm the result</h2>
          <p className="mt-4 max-w-4xl leading-7 text-slate-600">Send a short symptom summary and the equipment model to your supplier or project technician. After an authorized intervention, record the same readings and states again, with times, and verify the expected result at the installation before closing the case.</p>
          <a href={`mailto:${site.email}?subject=Water%20meter%20support%20summary`} className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800">Contact CalinMeters support</a>
        </section>

        <nav aria-label="Related water meter pages" className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 py-8 text-sm font-semibold text-primary-700">
          <Link className="underline underline-offset-4" href="/products/sts-prepaid-water-meter/">Compare prepaid water meters</Link>
          <Link className="underline underline-offset-4" href="/products/sts-prepaid-multi-jet-water-meter-brass/">Brass multi-jet water meter</Link>
          <Link className="underline underline-offset-4" href="/products/sts-prepaid-ultrasonic-water-meter/">Ultrasonic water meter</Link>
        </nav>
      </div>
    </main>
  );
}

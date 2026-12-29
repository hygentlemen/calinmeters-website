import Link from 'next/link';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { QuoteLink } from '@/components/catalog/QuoteLink';
import { site } from '@/lib/site';

const symptoms = [
  {
    id: 'blank-ciu',
    title: 'The CIU screen is blank',
    checks: [
      'Check the power supply specified for your CIU model and its accessible connections. If it has user-replaceable batteries, check their condition and marked polarity.',
      'Record whether the screen remains blank or briefly lights up. Photograph any visible indicator or message; note when the problem started.',
      'If the meter has an accessible display, record its reading and status as well. Note whether water is flowing at the installation.',
    ],
    next: 'If the screen stays blank, contact the supplier for inspection. Keep the meter sealed and use only the specified power supply.',
  },
  {
    id: 'ciu-communication',
    title: 'The CIU is on but cannot communicate with the meter',
    checks: [
      'Compare the meter and CIU identifiers with the installation record, and ask the operator to check their current pairing.',
      'Record the installed link type, such as RF, PLC or cable, and any recent change to location, wiring or power. Check only connections intended to be accessible to the user.',
      'Check the CIU-to-meter link and the gateway or cellular connection separately. Record the local display and the backend’s last successful update.',
    ],
    next: 'Send the identifiers, link type and exact display message to the project technician. Have the technician follow the model procedure for pairing changes or a test with another CIU.',
  },
  {
    id: 'token-rejected',
    title: 'A recharge token is rejected',
    checks: [
      'Copy the exact display message and check its meaning in the guide for your model and firmware.',
      'Check that the receipt is for the intended meter and compare every entered digit, including leading zeros. Record whether the token was entered before and whether any earlier attempt changed the local balance.',
      'Keep the transaction reference, time and outcome. Tell the operator about any recent meter replacement or configuration change, without sharing keys or technical tokens.',
    ],
    next: 'Ask the vending operator to check the transaction and meter configuration, then confirm the local balance. Use reset or key-change procedures only under the operator’s instructions for your meter.',
  },
  {
    id: 'reading-mismatch',
    title: 'The local reading or balance differs from the backend',
    checks: [
      'Confirm that both records refer to the same meter. Record the local observation time, backend measurement time and, if available, server receipt time, including the time zone.',
      'Compare the same quantity and unit: cumulative volume, remaining volume credit and monetary balance are different values. Where a mechanical register is fitted, record it separately from the electronic reading.',
      'Check the reporting interval and latest successful upload. Compare readings from the same time period, and mark missing values as unknown.',
    ],
    next: 'Send the readings, their timestamps and the last successful report to support so the team can check reporting delays and investigate the difference.',
  },
  {
    id: 'balance-and-flow',
    title: 'Credit and water supply do not behave as expected',
    checks: [
      'Record the current local balance and its unit, the displayed message, the local cumulative reading and the observed supply condition at the same time.',
      'Have the operator check the billing mode, any overdraft or emergency-credit allowance, and maintenance settings against the local balance.',
      'If there is credit but no water, ask the project technician to distinguish a supply interruption from a meter or valve issue. If water continues after credit is exhausted, record the actual condition before settings are changed.',
    ],
    next: 'Arrange an inspection if supply or credit behaves differently from the agreed configuration. Leave billing changes to the authorized operator.',
  },
  {
    id: 'valve-result',
    title: 'A valve command and the observed water flow disagree',
    checks: [
      'Record the command reference, requested action and time. Check whether the task is queued, accepted or completed, and save its final result.',
      'Record the meter feedback and its timestamp alongside the command status, using the feedback available for your model.',
      'Have the project technician verify the physical supply condition using the agreed site procedure. Compare observations from the same time period and account for delayed reports.',
    ],
    next: 'Save the readings and event logs for the technician. Have the actual water flow checked before closing the case; keep the meter sealed and do not force the valve.',
  },
] as const;

const recordItems = [
  ['Equipment', 'Full meter model and size, CIU model if fitted, hardware/firmware version if known, and installation date. Keep equipment identifiers in your private support record.'],
  ['Symptom and timing', 'Exact display text, first occurrence, time zone, whether the issue is continuous, and any recent installation or configuration change.'],
  ['Local observations', 'Display photographs, local balance with its unit, cumulative reading, available battery indication and observed supply condition. Note the time of each observation.'],
  ['System records', 'Last measurement and server receipt times, reporting interval if known, gateway status, and relevant transaction or command references and results.'],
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
            <p className="mt-6 text-lg leading-8 text-slate-700">Find your symptom, follow the first checks and send a clear summary to your supplier or project technician.</p>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">For prepaid water meters and compatible customer interface units (CIUs). Keep your model’s manual and installation details handy for power requirements, display messages and billing settings.</p>
          </div>
          <nav aria-label="On this guide" className="mt-7 flex flex-wrap gap-3 text-sm font-semibold">
            <a className="inline-flex min-h-11 items-center rounded-lg bg-primary-700 px-4 py-2 text-white hover:bg-primary-800" href="#symptoms">Find your symptom</a>
            <a className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-primary-800 hover:bg-primary-50" href="#support-record">Prepare a support record</a>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <section aria-labelledby="before-checks-heading" className="rounded-2xl border border-primary-100 bg-primary-50 p-6 sm:p-8">
          <h2 id="before-checks-heading" className="text-2xl font-bold text-slate-950">Before you start</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div><h3 className="font-semibold text-primary-900">1. Identify the equipment</h3><p className="mt-2 text-sm leading-7 text-slate-700">Find the full meter and CIU model numbers, matching manual and installation record.</p></div>
            <div><h3 className="font-semibold text-primary-900">2. Save the readings</h3><p className="mt-2 text-sm leading-7 text-slate-700">Capture display messages, readings and times before any reset, replacement, settings change or control command.</p></div>
            <div><h3 className="font-semibold text-primary-900">3. Work safely</h3><p className="mt-2 text-sm leading-7 text-slate-700">Leave sealed equipment, electrical terminals and valve tests to authorized technicians.</p></div>
          </div>
        </section>

        <section id="symptoms" className="scroll-mt-24 py-14" aria-labelledby="symptoms-heading">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-700">Choose the observed problem</p>
          <h2 id="symptoms-heading" className="mt-2 text-3xl font-bold text-slate-950">What is happening at the installation?</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-600">Open the matching symptom below and work through the checks. Note any details you need the operator or technician to confirm.</p>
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
              <p className="mt-4 leading-7 text-slate-600">Use the CSV checklist in a spreadsheet or copy the fields into your service record. Mark unavailable values as “unknown”.</p>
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
              <p className="mt-3 text-sm leading-7 text-slate-300">Download the CSV, fill it on your device and share it with your support contact.</p>
              <a href="/downloads/water-meter-support-record.csv" download className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-white px-4 py-3 text-center text-sm font-semibold text-primary-800 hover:bg-primary-50">Download blank checklist (CSV)</a>
              <p className="mt-5 text-sm leading-7 text-slate-300">Keep completed records private. Share only the necessary identifiers through your agreed support channel. Omit passwords, keys, full recharge tokens and unrelated customer information.</p>
            </aside>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8" aria-labelledby="support-next-heading">
          <h2 id="support-next-heading" className="text-2xl font-bold text-slate-950">Agree the next check and confirm the result</h2>
          <p className="mt-4 max-w-4xl leading-7 text-slate-600">Send a short symptom summary and the equipment model to your supplier or project technician. After an authorized intervention, record the same readings and states again, with times, and verify the expected result at the installation before closing the case.</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <QuoteLink topic="Water meter and CIU troubleshooting" category="water" buyer="support"
              context="water_guide_support" label="Get water meter support" />
            <a href={`mailto:${site.email}?subject=Water%20meter%20support%20summary`} className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline">Email technical support</a>
          </div>
        </section>

        <nav aria-label="Related water meter pages" className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 py-8 text-sm font-semibold text-primary-700">
          <Link className="underline underline-offset-4" href="/products/sts-prepaid-water-meter/">Compare prepaid water meters</Link>
          <Link className="underline underline-offset-4" href="/guides/multi-jet-vs-ultrasonic-prepaid-water-meter/">Multi-jet vs. ultrasonic selection video</Link>
          <Link className="underline underline-offset-4" href="/products/sts-prepaid-multi-jet-water-meter-brass/">Brass multi-jet water meter</Link>
          <Link className="underline underline-offset-4" href="/products/sts-prepaid-ultrasonic-water-meter/">Ultrasonic water meter</Link>
        </nav>
      </div>
    </main>
  );
}

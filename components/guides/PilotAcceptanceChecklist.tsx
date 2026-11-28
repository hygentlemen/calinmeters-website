'use client';

import { useState } from 'react';

type FieldDefinition = {
  id: string;
  label: string;
  hint?: string;
  multiline?: boolean;
};

const recordSections: Array<{ title: string; fields: FieldDefinition[] }> = [
  {
    title: '1. Site and operating plan',
    fields: [
      { id: 'project', label: 'Project / site reference' },
      { id: 'date', label: 'Survey date, time and time zone' },
      { id: 'scope', label: 'Pilot scope and sample selection', hint: 'Applications, installation types, planned device quantity and why these locations were selected.', multiline: true },
      { id: 'network', label: 'Meter network and separate backhaul', hint: 'Identify the actual link: proprietary RF-LoRa, LoRaWAN, PLC, wired or direct cellular. Record gateway-to-platform backhaul separately.', multiline: true },
      { id: 'site', label: 'Site conditions and proposed locations', hint: 'Map reference, access, obstructions, mounting position, power, antenna arrangement and operator coverage where applicable.', multiline: true },
      { id: 'criteria', label: 'Agreed criteria and observation period', hint: 'Record project-specific reporting intervals, permitted delays, coverage/read criteria, recovery time and the person approving them. Leave unknowns unresolved.', multiline: true },
    ],
  },
  {
    title: '2. Equipment and configuration',
    fields: [
      { id: 'meter', label: 'Meter model, hardware and firmware' },
      { id: 'ciu', label: 'CIU model, firmware and link to meter', hint: 'If no CIU is used, record not applicable.' },
      { id: 'gateway', label: 'Gateway / concentrator and configuration reference' },
      { id: 'identity', label: 'Device register and serial-number mapping', hint: 'Record the register reference or sample serials and their site positions. Use an internal account reference rather than customer personal details.', multiline: true },
      { id: 'setup', label: 'Approved setup and test method', hint: 'Metering mode, units, tariff/configuration reference, reporting schedule and model-specific work instruction. Do not include keys, passwords or usable tokens.', multiline: true },
      { id: 'responsibility', label: 'Test responsibility and safe restoration plan', hint: 'Who is authorized to test; how normal supply, configuration and records will be checked afterwards.', multiline: true },
    ],
  },
];

const checks = [
  {
    id: 'identity-check',
    title: 'Device identity and local operation',
    prompt: 'Match the installed meter, CIU, gateway and account references. Confirm the correct model configuration and record local status before testing.',
  },
  {
    id: 'coverage-check',
    title: 'Coverage and data freshness',
    prompt: 'Record results at representative and difficult locations. Include test time, method, local reading, platform reading and collection/arrival times. Compare only with the criteria agreed for this network.',
  },
  {
    id: 'credit-check',
    title: 'Credit and transaction reconciliation',
    prompt: 'Under the approved test procedure, compare the transaction reference, issued units and meter balance before/after. Account for consumption and configured deductions. Keep full tokens out of this worksheet.',
  },
  {
    id: 'recovery-check',
    title: 'Communication loss and recovery',
    prompt: 'If an interruption test is authorized, record what continued locally, what stopped remotely, and what happened after restoration. Distinguish newly collected data from delayed records; do not interrupt live supply without an approved procedure.',
  },
  {
    id: 'control-check',
    title: 'Command result and observed condition',
    prompt: 'For an authorized model-specific control test, record task creation, acknowledgement, final result and separately verified meter/relay/valve condition. A queued or accepted task alone is not proof of physical operation.',
  },
  {
    id: 'handover-check',
    title: 'Handover and outstanding actions',
    prompt: 'Confirm the device/configuration register, operator training, support responsibility and agreed escalation route. Identify unresolved evidence and retests before any wider rollout.',
  },
];

const closingFields: FieldDefinition[] = [
  { id: 'exceptions', label: 'Exceptions, action owner and target date', hint: 'Include the affected sample, missing evidence, corrective action and retest requirement.', multiline: true },
  { id: 'decision', label: 'Decision and limits', hint: 'Record pending review, accepted pilot scope, or further work required. Acceptance applies only to the agreed scope and recorded criteria.', multiline: true },
  { id: 'reviewers', label: 'Installer / operator / reviewer sign-off references', hint: 'Names or initials, roles, review dates and signed-record reference. Completing this worksheet is not itself approval.', multiline: true },
];

const statuses = ['Not tested', 'Pass against agreed criterion', 'Fail', 'Blocked / evidence missing', 'Not applicable — reason recorded'];

function csvCell(value: string) {
  // Quote cells and neutralize formula prefixes when a spreadsheet opens the file.
  const safe = /^[\s\u0000-\u001f]*[=+\-@]/u.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

function RecordField({ field, value, onChange }: { field: FieldDefinition; value: string; onChange: (value: string) => void }) {
  const controlId = `pilot-${field.id}`;
  const classes = 'mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-950 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-200 print:hidden';
  return <div className={field.multiline ? 'sm:col-span-2' : undefined}>
    <label htmlFor={controlId} className="block text-sm font-semibold text-slate-900">{field.label}</label>
    {field.hint && <p id={`${controlId}-hint`} className="mt-1 text-sm leading-6 text-slate-600">{field.hint}</p>}
    {field.multiline ? <textarea id={controlId} rows={3} autoComplete="off" value={value} onChange={event => onChange(event.target.value)} aria-describedby={field.hint ? `${controlId}-hint` : undefined} className={classes} />
      : <input id={controlId} type="text" autoComplete="off" value={value} onChange={event => onChange(event.target.value)} aria-describedby={field.hint ? `${controlId}-hint` : undefined} className={classes} />}
    <p className="mt-2 hidden min-h-8 whitespace-pre-wrap break-words border-b border-slate-300 py-2 text-sm print:block">{value || 'Not recorded'}</p>
  </div>;
}

export function PilotAcceptanceChecklist() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [downloadNotice, setDownloadNotice] = useState('');
  const update = (id: string, value: string) => setValues(previous => ({ ...previous, [id]: value }));

  function downloadRecord() {
    const rows = [['Section', 'Field', 'Recorded response']];
    for (const section of recordSections) {
      for (const field of section.fields) rows.push([section.title, field.label, values[field.id] || '']);
    }
    for (const check of checks) {
      rows.push(['3. Test evidence', check.title, values[`${check.id}-status`] || 'Not tested']);
      rows.push(['3. Test evidence', `${check.title} — observations`, values[`${check.id}-notes`] || '']);
      rows.push(['3. Test evidence', `${check.title} — evidence reference`, values[`${check.id}-evidence`] || '']);
    }
    for (const field of closingFields) rows.push(['4. Review and handover', field.label, values[field.id] || '']);
    const csv = '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'calinmeters-pilot-acceptance-record.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloadNotice('Download requested. Check your browser downloads for the CSV; your entries have not been submitted.');
  }

  return <section id="pilot-acceptance-checklist" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-8">
    <style jsx global>{`
      @media print {
        body > *:not(main), main > section, main > div > *:not(#pilot-acceptance-checklist) { display: none !important; }
        main > div { max-width: none; padding: 0 !important; }
        #pilot-acceptance-checklist { width: 100%; margin: 0; border: 0; padding: 0; background: white; }
        #pilot-acceptance-checklist fieldset, #pilot-acceptance-checklist article { break-inside: avoid; }
        #pilot-acceptance-checklist h2, #pilot-acceptance-checklist h3 { break-after: avoid; }
      }
    `}</style>
    <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary-700">Working record</p>
    <h2 className="mt-2 text-3xl font-bold text-slate-950">Site survey and pilot acceptance checklist</h2>
    <p className="mt-4 max-w-4xl leading-7 text-slate-700">Complete one record per site and pilot configuration. Reference your detailed device register and evidence files. An untested item or missing record remains unresolved.</p>
    <div className="mt-5 rounded-lg border border-primary-100 bg-primary-50 p-4 text-sm leading-6 text-slate-700 print:hidden">
      <p>This worksheet does not send or save your entries. Download a copy before leaving; refreshing the page clears them. Keep passwords, keys, usable tokens and customer personal details out of this record.</p>
    </div>
    <div className="mt-6 flex flex-wrap gap-3 print:hidden">
      <a href="/downloads/metering-site-survey-and-pilot-acceptance.csv" download className="inline-flex min-h-11 items-center rounded-lg border border-primary-200 bg-white px-4 py-2.5 text-sm font-semibold text-primary-800 hover:bg-primary-50">Download blank CSV</a>
      <button type="button" onClick={downloadRecord} className="min-h-11 rounded-lg bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700">Download filled CSV</button>
      <button type="button" onClick={() => window.print()} className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700">Print this record</button>
    </div>
    <p role="status" className="mt-3 text-sm leading-6 text-primary-800 print:hidden">{downloadNotice}</p>

    <div className="mt-8 space-y-8">
      {recordSections.map(section => <fieldset key={section.title} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <legend className="px-2 text-lg font-bold text-slate-950">{section.title}</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          {section.fields.map(field => <RecordField key={field.id} field={field} value={values[field.id] || ''} onChange={value => update(field.id, value)} />)}
        </div>
      </fieldset>)}

      <div>
        <h3 className="text-xl font-bold text-slate-950">3. Test evidence</h3>
        <p className="mt-2 text-sm leading-7 text-slate-600">Agree the procedure and criterion before selecting a result. Record date/time, units, expected outcome and actual observation; reference supporting files without including confidential credentials.</p>
        <div className="mt-5 space-y-5">{checks.map(check => <article key={check.id} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <h4 className="text-lg font-bold text-slate-950">{check.title}</h4>
          <p className="mt-2 text-sm leading-7 text-slate-600">{check.prompt}</p>
          <label htmlFor={`pilot-${check.id}-status`} className="mt-5 block text-sm font-semibold text-slate-900">{check.title}: result</label>
          <select id={`pilot-${check.id}-status`} value={values[`${check.id}-status`] || 'Not tested'} onChange={event => update(`${check.id}-status`, event.target.value)} className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-200 print:hidden">
            {statuses.map(status => <option key={status}>{status}</option>)}
          </select>
          <p className="mt-2 hidden font-semibold print:block">{values[`${check.id}-status`] || 'Not tested'}</p>
          <div className="mt-5 grid gap-5">
            <RecordField field={{ id: `${check.id}-notes`, label: `${check.title}: observations`, multiline: true }} value={values[`${check.id}-notes`] || ''} onChange={value => update(`${check.id}-notes`, value)} />
            <RecordField field={{ id: `${check.id}-evidence`, label: `${check.title}: evidence reference` }} value={values[`${check.id}-evidence`] || ''} onChange={value => update(`${check.id}-evidence`, value)} />
          </div>
        </article>)}</div>
      </div>

      <fieldset className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <legend className="px-2 text-lg font-bold text-slate-950">4. Review and handover</legend>
        <div className="grid gap-5 sm:grid-cols-2">{closingFields.map(field => <RecordField key={field.id} field={field} value={values[field.id] || ''} onChange={value => update(field.id, value)} />)}</div>
      </fieldset>
    </div>
    <p className="mt-6 text-sm leading-6 text-slate-600">Planning worksheet from CalinMeters. It does not replace the approved installation instructions, a site safety procedure or signed project acceptance.</p>
  </section>;
}

import assert from 'node:assert/strict';
import test from 'node:test';
import { collectGa4Data, collectGscData } from './daily-analytics-report.mjs';
import { gaCalendarAtRequest, makeWindow } from './analytics-report-windows.mjs';
import { parseInspectionUrls } from './search-console-targets.mjs';
import pageModified from '../data/page-modified.json' with { type: 'json' };

test('default inspection covers every registered URL and preserves manual subsets', () => {
  const urls = parseInspectionUrls('');
  assert.deepEqual(urls, Object.keys(pageModified).map(route => 'https://calinmeters.com' + route));
  assert.ok(urls.includes('https://calinmeters.com/'));
  assert.ok(urls.includes('https://calinmeters.com/guides/sts-token-rejected/'));
  assert.equal(urls.filter(url => new URL(url).pathname.startsWith('/fr/')).length, 11);
  const manual = 'https://calinmeters.com, https://calinmeters.com/fr/\nhttps://calinmeters.com/';
  assert.deepEqual(parseInspectionUrls(manual), ['https://calinmeters.com/', 'https://calinmeters.com/fr/']);
  assert.throws(() => parseInspectionUrls(' , '), /does not contain any URLs/);
  assert.throws(() => parseInspectionUrls('invalid link'), /Invalid URL/);
});

const gaToday = makeWindow('2026-09-06', 1);
const ga30 = makeWindow('2026-09-06', 30);
const ga90 = makeWindow('2026-09-06', 90);

test('GA4 calendar closure follows property midnight in winter and summer', () => {
  for (const [date, before, after] of [
    ['2026-12-20', '2026-12-21T07:59:59Z', '2026-12-21T08:00:00Z'],
    ['2026-07-05', '2026-07-06T06:59:59Z', '2026-07-06T07:00:00Z'],
  ]) {
    const check = instant => gaCalendarAtRequest(date, 'America/Los_Angeles', new Date(instant));
    assert.deepEqual(check(before), { calendarClosed: false, propertyDateAtRequest: date });
    assert.equal(check(after).calendarClosed, true);
    assert.equal(gaCalendarAtRequest(date, 'Asia/Shanghai', new Date(before)).calendarClosed, true);
    for (const zone of ['', 'not-a-zone']) assert.equal(gaCalendarAtRequest(date, zone, new Date(after)).calendarClosed, null);
  }
});

test('collector retains English events in site totals and reuses responses for the French subset', async () => {
  const calls = [];
  let metadataCalls = 0;
  const analyticsData = { properties: { getMetadata: async () => {
    metadataCalls += 1;
    return { data: { dimensions: ['result', 'product_category', 'product_id', 'buyer_type'].map(name => ({ apiName: `customEvent:${name}` })) } };
  }, runReport: async ({ requestBody }) => {
    calls.push(requestBody);
    const events = requestBody.dimensionFilter?.filter?.inListFilter?.values || [];
    return { data: { rows: events.map(eventName => ({
      dimensionValues: requestBody.dimensions.map(({ name }) => ({ value: name === 'eventName' ? eventName : name === 'customEvent:result' ? 'success' : 'not_selected' })),
      metricValues: [{ value: '1' }],
    })) } };
  } } };
  const data = await collectGa4Data({ analyticsData, gaProperty: 'properties/test', gaToday, ga30, ga90 });
  const splits = calls.filter(body => body.dimensionFilter?.filter?.stringFilter?.value === 'inquiry_verification_issue');
  assert.equal(calls.length - splits.length, 17, 'reuse event data; do not add duplicate French API requests');
  assert.equal(splits.length, 3, 'at most one shared verification breakdown per affected window');
  assert.equal(data.overviewQuality.calendarClosed, null);
  assert.deepEqual(data.overview, []);
  assert.equal(metadataCalls, 1, 'discover definitions only once for all windows');
  for (const window of ['Today', '30', '90']) {
    assert.ok(data.siteConversions[`inquiry${window}`].rows.some(row => row.eventName === 'contact_form_submit'));
    assert.ok(data.siteConversions[`actions${window}`].rows.some(row => row.eventName === 'email_click'));
    assert.ok(data.siteConversions[`actions${window}`].rows.some(row => row.eventName === 'inquiry_cta_click'));
    assert.ok(data.french[`inquiry${window}`].rows.every(row => row.eventName.startsWith('fr_')));
    assert.ok(data.french[`actions${window}`].rows.every(row => row.eventName.startsWith('fr_') || row.eventName === 'language_switch'));
  }
});

test('available optional source and verification fields do not displace core action dimensions', async () => {
  const data = await collect(metadataClient(['product_category', 'product_id', 'buyer_type', 'result', 'source_page', 'challenge_reason'], (body) => {
    const actions = body.dimensionFilter.filter.inListFilter.values.includes('inquiry_cta_click');
    const values = {
      eventName: actions ? 'inquiry_cta_click' : 'contact_form_submit',
      'customEvent:buyer_type': 'mini_grid', 'customEvent:product_id': 'ca168-gprs',
      'customEvent:product_category': 'electricity', 'customEvent:result': 'challenge_error',
      'customEvent:source_page': '/solutions/solar-mini-grid-metering/',
      'customEvent:challenge_reason': 'siteverify_failed',
    };
    return { data: { rows: [{
      dimensionValues: body.dimensions.map(({ name }) => ({ value: values[name] })),
      metricValues: [{ value: '2' }],
    }] } };
  }));
  const { actionsToday, inquiryToday } = data.siteConversions;
  assert.equal(actionsToday.controlledDimensionsAvailable, true);
  assert.equal(actionsToday.rows[0].buyerType, 'mini_grid');
  assert.equal(actionsToday.rows[0].productCategory, 'electricity');
  assert.equal(actionsToday.rows[0].sourcePage, '/solutions/solar-mini-grid-metering/');
  assert.equal(inquiryToday.rows[0].challengeReason, 'siteverify_failed');
  assert.equal(inquiryToday.resultDimensionAvailable, true);
});

test('all four daily GSC queries use the same delayed day while French windows remain independent', async () => {
  const calls = [];
  const searchConsole = { searchanalytics: { query: async ({ requestBody }) => {
    calls.push(requestBody); return { data: { rows: [] } };
  } } };
  await collectGscData({ searchConsole, gscSiteUrl: 'https://calinmeters.com/',
    gscDay: makeWindow('2026-09-03', 1), gsc30: makeWindow('2026-09-03', 30), gsc90: makeWindow('2026-09-03', 90),
  });
  assert.equal(calls.length, 10);
  for (const call of calls.slice(0, 4)) {
    assert.equal(call.startDate, '2026-09-03'); assert.equal(call.endDate, '2026-09-03');
  }
  assert.equal(calls[4].startDate, '2026-08-05');
  assert.equal(calls[5].startDate, '2026-06-06');
});

function metadataClient(names, run, metadataError) {
  return { properties: {
    getMetadata: async () => {
      if (metadataError) throw metadataError;
      return { data: { dimensions: names.map(name => ({ apiName: `customEvent:${name}` })) } };
    },
    runReport: async ({ requestBody }) => {
      if (!requestBody.dimensionFilter?.filter?.inListFilter) return { data: { rows: [] } };
      return run(requestBody);
    },
  } };
}

function inquiryPage(body, offset = 0, rowCount = 1, metadata = {}) {
  return { data: {
    rowCount, metadata,
    rows: [{
      dimensionValues: body.dimensions.map(({ name }) => ({ value: name === 'eventName' ? 'fr_quote_submit' : name === 'customEvent:result' ? 'success' : `product_${offset}` })),
      metricValues: [{ value: '1' }],
    }],
  } };
}

async function collect(client) {
  return collectGa4Data({ analyticsData: client, gaProperty: 'properties/test', gaToday, ga30, ga90 });
}

function verificationClient(onSplit, { observed = 6, limited = false } = {}) {
  const client = metadataClient(['result'], body => {
    const events = body.dimensionFilter.filter.inListFilter.values;
    if (!events.includes('inquiry_verification_issue') || !observed) return { data: { rows: [] } };
    return { data: {
      metadata: { timeZone: 'America/Los_Angeles', subjectToThresholding: limited },
      rows: [{ dimensionValues: [{ value: 'inquiry_verification_issue' }, { value: '(not set)' }],
        metricValues: [{ value: String(observed) }] }],
    } };
  });
  const base = client.properties.runReport;
  client.properties.runReport = async req => req.requestBody.dimensions.some(d => d.name === 'pagePath')
    ? onSplit(req.requestBody) : base(req);
  return client;
}

function verificationResponse(metadata = {}) {
  return { data: {
    metadata: { timeZone: 'America/Los_Angeles', ...metadata },
    rows: [['calinmeters.com', '/', '1'], ['calinmeters.com', '/fr/', '2'],
      ['preview.invalid', '/fr/', '1'], ['calinmeters.com', '/PRIVATE_PATH/', '1'], ['', '', '1']]
      .map(([host, path, value]) => ({ dimensionValues: [{ value: host }, { value: path }], metricValues: [{ value }] })),
  } };
}

test('shared verification issues use only the actual public form paths and omit raw URLs', async () => {
  const calls = [];
  const client = verificationClient(body => { calls.push(body); return verificationResponse(); });
  const data = await collect(client);
  assert.equal(calls.length, 3);
  for (const [label, win] of [['Today', gaToday], ['30', ga30], ['90', ga90]]) {
    const split = data.siteConversions['inquiry' + label].verificationByForm;
    assert.equal(split.status, 'available');
    assert.deepEqual(split.counts, { en: 1, fr: 2, unknown: 3 });
    assert.equal(split.quality.calendarClosed, true);
    assert.equal(data.french['inquiry' + label].verificationByForm, undefined);
    assert.deepEqual(data.french['inquiry' + label].rows, []);
    const call = calls.find(r => r.dateRanges[0].startDate === win.startDate);
    assert.deepEqual(call.dateRanges, [{ startDate: win.startDate, endDate: win.endDate }]);
    assert.deepEqual(call.dimensions.map(d => d.name), ['hostName', 'pagePath']);
    assert.equal(call.dimensionFilter.filter.fieldName, 'eventName');
    assert.deepEqual(call.dimensionFilter.filter.stringFilter,
      { value: 'inquiry_verification_issue', matchType: 'EXACT', caseSensitive: true });
  }
  assert.doesNotMatch(JSON.stringify(data), /PRIVATE_PATH|preview\.invalid/);
});

test('missing or limited shared events skip the extra call, and incomplete splits preserve overall totals', async () => {
  for (const opts of [{ observed: 0 }, { limited: true }]) {
    let calls = 0;
    const data = await collect(verificationClient(() => { calls++; return verificationResponse(); }, opts));
    assert.equal(calls, 0);
    assert.equal(data.siteConversions.inquiryToday.verificationByForm, undefined);
  }
  for (const [run, status] of [
    [() => { throw new Error('PRIVATE_PATH'); }, 'unavailable'],
    [() => verificationResponse({ subjectToThresholding: true }), 'limited'],
    [() => verificationResponse({ samplingMetadatas: [{}] }), 'limited'],
    [() => ({ data: { rows: [] } }), 'unmatched'],
    [() => verificationResponse(), 'unmatched'],
  ]) {
    const data = await collect(verificationClient(run, { observed: 7 }));
    const inquiry = data.siteConversions.inquiryToday;
    assert.equal(inquiry.rows[0].eventCount, '7');
    assert.equal(inquiry.verificationByForm.status, status);
    assert.equal(inquiry.verificationByForm.counts, undefined);
    assert.doesNotMatch(JSON.stringify(data), /PRIVATE_PATH/);
  }
});

test('weekly verification checks use each seven-day range independently', async () => {
  const { collectWeeklyData } = await import('./daily-analytics-report.mjs');
  const calls = [];
  const data = await collectWeeklyData({
    analyticsData: verificationClient(body => { calls.push(body.dateRanges[0]); return verificationResponse(); }),
    gaProperty: 'properties/test', endDate: '2026-10-11', gscSiteUrl: 'https://example.com/',
    searchConsole: { searchanalytics: { query: async () => ({ data: { rows: [] } }) } },
  });
  assert.equal(calls.length, 2);
  for (const period of Object.values(data.periods)) {
    const { startDate, endDate } = period.gaWindow;
    assert.equal(calls.filter(r => r.startDate === startDate && r.endDate === endDate).length, 1);
    assert.deepEqual(period.gaInquiries.data.verificationByForm.counts, { en: 1, fr: 2, unknown: 3 });
  }
});

test('result remains queryable when product and buyer dimensions are not registered', async () => {
  const data = await collect(metadataClient(['result'], body => {
    assert.deepEqual(body.dimensions.map(x => x.name), body.dimensionFilter.filter.inListFilter.values.includes('fr_quote_submit')
      ? ['eventName', 'customEvent:result'] : ['eventName']);
    return inquiryPage(body);
  }));
  const result = data.french.inquiry90;
  assert.equal(result.controlledDimensionsAvailable, false);
  assert.equal(result.resultDimensionAvailable, true);
  assert.equal(result.rows[0].result, 'success');
  assert.deepEqual(result.dimensionStatus.missing, ['customEvent:product_category', 'customEvent:product_id', 'customEvent:buyer_type']);
});

test('metadata failures independently validate dimensions rather than assuming all missing', async () => {
  const data = await collect(metadataClient([], body => inquiryPage(body), new Error('metadata unavailable')));
  assert.equal(data.french.inquiry30.resultDimensionAvailable, true);
  assert.equal(data.french.inquiry30.dimensionStatus.lookupStatus, 'query_validated');
  assert.deepEqual(data.french.inquiry30.dimensionStatus.missing, []);
  assert.equal(data.french.inquiry30.rows[0].eventCount, '1');
});

test('a dimension removed after metadata discovery does not discard valid result breakdowns', async () => {
  const data = await collect(metadataClient(['result', 'product_id', 'buyer_type'], body => {
    if (body.dimensions.some(({ name }) => name === 'customEvent:buyer_type')) {
      throw Object.assign(new Error('customEvent:buyer_type is not a valid dimension'), { code: 400 });
    }
    return inquiryPage(body);
  }));
  const report = data.french.inquiry90;
  assert.equal(report.resultDimensionAvailable, true);
  assert.equal(report.rows[0].result, 'success');
  assert.ok(report.dimensionStatus.available.includes('customEvent:product_id'));
  assert.deepEqual(report.dimensionStatus.missing, ['customEvent:product_category', 'customEvent:buyer_type']);
});

test('pagination stops at the safety cap and never labels truncated counts complete', async () => {
  const data = await collect(metadataClient(['result'], body => {
    const page = inquiryPage(body, 0, 10001);
    page.data.rows = Array.from({ length: 100 }, () => page.data.rows[0]);
    return page;
  }));
  assert.equal(data.french.inquiry90.rows.length, 10000);
  assert.equal(data.french.inquiry90.quality.truncated, true);
  assert.equal(data.french.inquiry90.quality.countsReliable, false);
});

test('sampling, other-row loss and empty reasons are retained as quality limits', async () => {
  const data = await collect(metadataClient(['result'], body => inquiryPage(body, 0, 1, {
    dataLossFromOtherRow: true, samplingMetadatas: [{ samplesReadCount: '5', samplingSpaceSize: '10' }],
    emptyReason: 'restricted', timeZone: 'America/Los_Angeles',
  })));
  const quality = data.french.inquiry90.quality;
  assert.equal(quality.sampled, true);
  assert.equal(quality.dataLossFromOtherRow, true);
  assert.equal(quality.emptyReason, 'restricted');
  assert.equal(quality.timeZone, 'America/Los_Angeles');
  assert.equal(quality.countsReliable, false);
});

test('controlled reports retain rows beyond the first page and preserve quality flags', async () => {
  const data = await collect(metadataClient(['result', 'product_id'], body => {
    const offset = Number(body.offset);
    return inquiryPage(body, offset, 2, { subjectToThresholding: true, timeZone: 'Asia/Shanghai' });
  }));
  const result = data.french.inquiry90;
  assert.equal(result.rows.length, 2);
  assert.deepEqual(result.rows.map(x => x.productId), ['product_0', 'product_1']);
  assert.equal(result.quality.truncated, false);
  assert.equal(result.quality.subjectToThresholding, true);
  assert.equal(result.quality.countsReliable, false);
});

test('authentication errors on result reports are not mislabeled as missing dimensions', async () => {
  await assert.rejects(collect(metadataClient(['result'], () => {
    throw Object.assign(new Error('customEvent:result access denied'), { code: 403 });
  })), /access denied/);
});

test('an empty page before rowCount is reached stays incomplete', async () => {
  const data = await collect(metadataClient(['result'], () => ({ data: { rowCount: 3, rows: [] } })));
  assert.equal(data.french.inquiry90.quality.truncated, true);
  assert.equal(data.french.inquiry90.quality.countsReliable, false);
});

test('weekly cohorts preserve their independent calendars and paginate matched GSC rows', async () => {
  const { collectWeeklyData } = await import('./daily-analytics-report.mjs');
  const calls = [];
  const data = await collectWeeklyData({
    analyticsData: { properties: { runReport: async ({ requestBody }) => ({ data: {
      rows: [], rowCount: 0, metadata: { timeZone: 'Asia/Shanghai' },
    } }) } },
    gaProperty: 'properties/test', endDate: '2026-10-11', gscSiteUrl: 'https://example.com/',
    searchConsole: { searchanalytics: { query: async ({ requestBody }) => {
      calls.push(requestBody);
      if (!requestBody.dimensions.length) return { data: { rows: [{ clicks: 2, impressions: 4, ctr: 0.5, position: 3 }] } };
      if (requestBody.dimensions.length === 1) {
        const values = requestBody.dimensions[0] === 'country' ? ['nga'] :
          ['https://calinmeters.com/', 'https://calinmeters.com/?productName=PRIVATE', 'https://example.com/PRIVATE/'];
        return { data: { rows: values.map(key => ({ keys: [key], clicks: 1, impressions: 2 })) } };
      }
      return { data: { rows: Array.from({ length: requestBody.startRow === 0 ? 25000 : 1 }, () => ({
        keys: ['sts meter', 'nga', 'MOBILE', 'https://example.com/'], clicks: 1, impressions: 2, ctr: 0.5, position: 3,
      })) } };
    } } },
  });
  assert.deepEqual(data.periods.current.gaWindow, makeWindow('2026-10-11', 7));
  assert.deepEqual(data.periods.current.gscWindow, makeWindow('2026-10-08', 7));
  assert.deepEqual(data.periods.previous.gaWindow, makeWindow('2026-10-04', 7));
  assert.deepEqual(data.periods.previous.gscWindow, makeWindow('2026-10-01', 7));
  assert.equal(data.periods.current.gscMatched.data.rows.length, 25001);
  assert.equal(data.periods.current.gscMatched.data.quality.capped, false);
  assert.equal(data.periods.current.gscMatched.data.quality.queryAnonymization, true);
  for (const period of Object.values(data.periods)) {
    assert.equal(period.gaOverview.data.quality.calendarClosed, true);
    assert.equal(period.gaInquiries.status, 'available');
    assert.equal(period.gaActions.status, 'available');
    assert.equal(period.gscPages.data.rows.length, 1);
    assert.equal(period.gscPages.data.rows[0].page, 'https://calinmeters.com/');
    assert.equal(period.gscPages.data.quality.excludedRows, 2);
    assert.doesNotMatch(JSON.stringify(period.gscPages), /PRIVATE/);
    assert.equal(period.gscCountries.data.rows[0].country, 'nga');
    assert.equal(period.gscCountries.data.quality.queryAnonymization, false);
  }
  assert.equal(calls.filter(x => x.startRow === 25000).length, 2);
});

test('both weekly windows keep actual inquiry outcomes separate from clicks and private lead quality', async () => {
  const { collectWeeklyData } = await import('./daily-analytics-report.mjs');
  const calls = [];
  const analyticsData = metadataClient(['result', 'product_category', 'product_id', 'buyer_type'], async body => {
    if (body.dimensions.length < 2) return { data: { rows: [] } };
    calls.push(body.dateRanges[0]);
    const isForm = body.dimensions.some(({ name }) => name === 'customEvent:result');
    const values = { eventName: isForm ? 'contact_form_submit' : 'inquiry_cta_click',
      'customEvent:product_id': 'ca168-gprs', 'customEvent:product_category': 'electricity',
      'customEvent:result': 'challenge_error', 'customEvent:buyer_type': 'support' };
    return { data: { rows: [{ dimensionValues: body.dimensions.map(({ name }) => ({ value: values[name] })),
      metricValues: [{ value: isForm ? '2' : '5' }] }], metadata: { timeZone: 'America/Los_Angeles' } } };
  });
  const data = await collectWeeklyData({
    analyticsData, gaProperty: 'properties/test', gscSiteUrl: 'https://example.com/', endDate: '2026-10-11',
    searchConsole: { searchanalytics: { query: async () => ({ data: {} }) } },
  });
  assert.equal(calls.length, 4);
  for (const period of Object.values(data.periods)) {
    const { startDate, endDate } = period.gaWindow;
    assert.equal(calls.filter(r => r.startDate === startDate && r.endDate === endDate).length, 2);
    const inquiry = period.gaInquiries.data.rows[0];
    assert.equal(inquiry.result, 'challenge_error');
    assert.equal(inquiry.buyerType, 'support');
    assert.equal(inquiry.eventCount, '2');
    const action = period.gaActions.data.rows[0];
    assert.equal(action.eventName, 'inquiry_cta_click');
    assert.equal(action.eventCount, '5');
    assert.equal(action.result, undefined);
    assert.equal(inquiry.qualified, undefined);
  }
});

test('weekly source failure remains unavailable without dropping the successful source', async () => {
  const { collectWeeklyData } = await import('./daily-analytics-report.mjs');
  const data = await collectWeeklyData({
    analyticsData: { properties: { runReport: async () => { throw new Error('permission'); } } },
    searchConsole: { searchanalytics: { query: async () => ({ data: { rows: [] } }) } },
    gaProperty: 'properties/test', gscSiteUrl: 'https://example.com/', endDate: '2026-10-11',
  });
  assert.equal(data.periods.current.gaOverview.status, 'unavailable');
  assert.equal(data.periods.current.gaInquiries.status, 'unavailable');
  assert.equal(data.periods.previous.gaActions.status, 'unavailable');
  assert.equal(data.periods.current.gscOverview.status, 'available');
});

test('scheduled catch-up keeps daily dates separate from completed Sunday cohorts', async () => {
  const { resolveReportDates } = await import('./analytics-report-windows.mjs');
  for (const [now, reportDate, weeklyDate] of [
    ['2026-11-17T08:09:59Z', '2026-11-16', '2026-11-15'],
    ['2026-11-18T08:00:00Z', '2026-11-17', '2026-11-15'],
    ['2026-11-15T15:59:59Z', '2026-11-14', '2026-11-08'],
    ['2026-11-15T16:00:00Z', '2026-11-15', '2026-11-15'],
    ['2027-01-01T00:00:00Z', '2026-12-31', '2026-12-27'],
  ]) {
    assert.deepEqual(resolveReportDates({ now: new Date(now), eventName: 'schedule' }), { reportDate, weeklyDate });
  }
});

test('quiet refresh uses Sunday for both artifacts even after a delayed trigger', async () => {
  const { resolveReportDates } = await import('./analytics-report-windows.mjs');
  for (const now of ['2026-11-16T15:17:00Z', '2026-11-17T23:17:00Z']) {
    assert.deepEqual(resolveReportDates({ now: new Date(now), eventName: 'schedule', schedule: '17 15 * * 1' }),
      { reportDate: '2026-11-15', weeklyDate: '2026-11-15' });
  }
});

test('manual reports remain opt-in and preserve explicit historical dates', async () => {
  const { resolveReportDates } = await import('./analytics-report-windows.mjs');
  const options = { now: new Date('2026-11-17T08:00:00Z'), eventName: 'workflow_dispatch' };
  assert.deepEqual(resolveReportDates(options), { reportDate: '2026-11-16', weeklyDate: null });
  assert.deepEqual(resolveReportDates({ ...options, reportDate: '2026-11-08', includeWeekly: 'true' }),
    { reportDate: '2026-11-08', weeklyDate: '2026-11-08' });
});

test('French coverage retains 11 URLs without converting missing rows to zero', async () => {
  const { buildPriorityCoverage } = await import('./daily-analytics-report.mjs');
  const missing = buildPriorityCoverage([]);
  assert.equal(missing.length, 11);
  assert.ok(missing.every(row => row.status === 'not_returned' && row.clicks === null
    && row.impressions === null && row.ctr === null && row.position === null));
  const coverage = buildPriorityCoverage([
    { page: missing[0].page, clicks: 0, impressions: 0, position: 0 },
    { page: missing[1].page.replace(/\/$/, ''), clicks: 1, impressions: 4, position: 2 },
    { page: missing[1].page, clicks: 2, impressions: 6, position: 4 },
  ]);
  assert.equal(coverage[0].status, 'returned');
  assert.equal(coverage[0].impressions, 0);
  assert.equal(coverage[0].position, null);
  assert.equal(coverage[0].ctr, null);
  assert.equal(coverage[1].clicks, 3);
  assert.equal(coverage[1].impressions, 10);
  assert.equal(coverage[1].ctr, 0.3);
  assert.equal(coverage[1].position, 3.2);
  assert.deepEqual(coverage.slice(2), missing.slice(2));
});

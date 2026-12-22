import { pathToFileURL } from 'node:url';
import { addIsoDays, gaCalendarAtRequest, makeWindow, resolveReportDates } from './analytics-report-windows.mjs';
import { google } from 'googleapis';
import fs from 'node:fs/promises';
import path from 'node:path';
import { parseInspectionUrls } from './search-console-targets.mjs';

import {
  buildDailyReportData,
  buildFeishuCard,
  formatDailyReport,
} from './daily-report-formatter.mjs';
import {
  retryTransientRequest,
  runWithConcurrency,
} from './analytics-request-control.mjs';

const FIXTURE_MODE = process.argv.includes('--fixture');
const FRENCH_PREFIX = '/fr/';
const SITE_ORIGIN = 'https://calinmeters.com';
const FRENCH_SITE_PREFIX = `${SITE_ORIGIN}${FRENCH_PREFIX}`;
const SEARCH_CONSOLE_DELAY_DAYS = 3;
const GA_REPORT_CONCURRENCY = 3;
const GA_REPORT_RETRY_ATTEMPTS = 3;
const GA_REPORT_RETRY_BASE_DELAY_MS = 750;
const SITE_INQUIRY_EVENTS = [
  'contact_form_start', 'contact_form_submit', 'fr_quote_start', 'fr_quote_submit', 'inquiry_verification_issue',
];
const SITE_ACTION_EVENTS = [
  'inquiry_cta_click',
  'whatsapp_click',
  'email_click',
  'contact_click',
  'fr_whatsapp_click',
  'fr_email_click',
  'fr_specification_download',
  'language_switch',
];
const localeRoutes = JSON.parse(
  await fs.readFile(new URL('../data/i18n-routes.json', import.meta.url), 'utf8'),
);
const FRENCH_PRIORITY_PAGES = localeRoutes.map(({ fr }) => new URL(fr, SITE_ORIGIN).toString());
const SITE_EVENT_DIMENSIONS = [
  'eventName',
  'customEvent:product_category',
  'customEvent:product_id',
  'customEvent:buyer_type',
  'customEvent:result',
];
const scopes = [
  'https://www.googleapis.com/auth/analytics.readonly',
  'https://www.googleapis.com/auth/webmasters.readonly',
];

const { reportDate, weeklyDate } = FIXTURE_MODE
  ? { reportDate: '2026-08-09', weeklyDate: null }
  : resolveReportDates({
    timeZone: process.env.REPORT_TIMEZONE || 'Asia/Shanghai',
    reportDate: process.env.REPORT_DATE,
    eventName: process.env.GITHUB_EVENT_NAME,
    schedule: process.env.REPORT_SCHEDULE,
    includeWeekly: process.env.INCLUDE_WEEKLY,
  });

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  if (FIXTURE_MODE) {
    const report = formatDailyReport(buildDailyReportData(createFixtureData()));
    assertFixtureReport(report);
    console.log(report);
    console.log('\nFixture validation passed.');
  } else {
    await generateLiveReport();
  }
}

async function generateLiveReport() {
  const required = ['GA_PROPERTY_ID', 'GSC_SITE_URL'];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    process.exitCode = 1;
    return;
  }

  const gaProperty = `properties/${process.env.GA_PROPERTY_ID}`;
  const gscSiteUrl = process.env.GSC_SITE_URL;
  const auth = createAuthClient();
  const analyticsData = google.analyticsdata({ version: 'v1beta', auth });
  const searchConsole = google.searchconsole({ version: 'v1', auth });
  const gaToday = makeWindow(reportDate, 1);
  const ga30 = makeWindow(reportDate, 30);
  const ga90 = makeWindow(reportDate, 90);
  const gscEndDate = addIsoDays(reportDate, -SEARCH_CONSOLE_DELAY_DAYS);
  const gscDay = makeWindow(gscEndDate, 1);
  const gsc30 = makeWindow(gscEndDate, 30);
  const gsc90 = makeWindow(gscEndDate, 90);

  try {
    const [ga4Result, gscResult] = await Promise.allSettled([
      collectGa4Data({ analyticsData, gaProperty, gaToday, ga30, ga90 }),
      collectGscData({ searchConsole, gscSiteUrl, gscDay, gsc30, gsc90 }),
    ]);

    if (ga4Result.status === 'rejected') {
      console.error(`GA4 data collection failed: ${formatError(ga4Result.reason)}`);
    }
    if (gscResult.status === 'rejected') {
      console.error(`GSC data collection failed: ${formatError(gscResult.reason)}`);
    }
    if (ga4Result.status === 'rejected' && gscResult.status === 'rejected') {
      throw new AggregateError(
        [ga4Result.reason, gscResult.reason],
        'GA4 and GSC data collection both failed.',
      );
    }

    const rawData = buildRawReportData({
      ga4Result,
      gscResult,
      gscDay,
      gaToday,
      ga30,
      ga90,
      gsc30,
      gsc90,
    });
    const report = formatDailyReport(buildDailyReportData(rawData));
    const [outFile, rawFile] = await Promise.all([
      writeReport(`daily-analytics-${reportDate}.md`, report),
      writeRawReport(`daily-analytics-${reportDate}.raw.json`, rawData),
    ]);

    console.log(report);
    console.log(`\nReport written to ${outFile}`);
    console.log(`Raw aggregate data written to ${rawFile}`);

    if (weeklyDate) {
      const weekly = await collectWeeklyData({ analyticsData, gaProperty, searchConsole, gscSiteUrl, endDate: weeklyDate });
      const weeklyFile = await writeRawReport(`weekly-analytics-${weeklyDate}.raw.json`, weekly);
      console.log(`Weekly aggregate data written to ${weeklyFile} (anchor ${weeklyDate})`);
    }

    if (process.env.FEISHU_WEBHOOK_URL && !process.argv.includes('--no-notify')) {
      await sendFeishu(report);
    }
  } catch (error) {
    console.error(`Daily report generation failed: ${formatError(error)}`);
    const message = renderFailureNotice();
    await writeReport(`daily-analytics-${reportDate}-failure.md`, message);
    console.error(message);

    if (process.env.FEISHU_WEBHOOK_URL && !process.argv.includes('--no-notify')) {
      try {
        await sendFeishu(message);
      } catch (feishuError) {
        console.error(`Failed to send Feishu failure notice: ${formatError(feishuError)}`);
      }
    }

    process.exitCode = 1;
  }
}

export async function collectGa4Data({ analyticsData, gaProperty, gaToday, ga30, ga90 }) {
  const dimensionStatus = await getEventDimensionStatus({ analyticsData, gaProperty, dateRange: gaToday });
  const [
    overview,
    devices,
    countries,
    pages,
    downloads,
    frenchTrafficToday,
    frenchTraffic30,
    frenchTraffic90,
    frenchOrganicLandingToday,
    frenchOrganicLanding30,
    frenchOrganicLanding90,
    siteInquiryToday,
    siteInquiry30,
    siteInquiry90,
    siteActionsToday,
    siteActions30,
    siteActions90,
  ] = await runWithConcurrency([
    () => runGaReport({
      analyticsData,
      gaProperty,
      metrics: ['activeUsers', 'sessions', 'screenPageViews', 'eventCount'],
      dateRange: gaToday,
      includeQuality: true,
    }),
    () => runGaReport({
      analyticsData,
      gaProperty,
      dimensions: ['deviceCategory'],
      metrics: ['activeUsers'],
      limit: 10,
    }),
    () => runGaReport({
      analyticsData,
      gaProperty,
      dimensions: ['country'],
      metrics: ['activeUsers', 'sessions', 'screenPageViews'],
      limit: 15,
    }),
    () => runGaReport({
      analyticsData,
      gaProperty,
      dimensions: ['pagePathPlusQueryString'],
      metrics: ['screenPageViews', 'activeUsers', 'averageSessionDuration'],
      limit: 20,
    }),
    () => runDownloadsReport({ analyticsData, gaProperty }),
    () => runFrenchTrafficReport({ analyticsData, gaProperty, dateRange: gaToday }),
    () => runFrenchTrafficReport({ analyticsData, gaProperty, dateRange: ga30 }),
    () => runFrenchTrafficReport({ analyticsData, gaProperty, dateRange: ga90 }),
    () => runFrenchOrganicLandingReport({ analyticsData, gaProperty, dateRange: gaToday }),
    () => runFrenchOrganicLandingReport({ analyticsData, gaProperty, dateRange: ga30 }),
    () => runFrenchOrganicLandingReport({ analyticsData, gaProperty, dateRange: ga90 }),
    () => runSiteInquiryReport({ analyticsData, gaProperty, dimensionStatus, dateRange: gaToday }),
    () => runSiteInquiryReport({ analyticsData, gaProperty, dimensionStatus, dateRange: ga30 }),
    () => runSiteInquiryReport({ analyticsData, gaProperty, dimensionStatus, dateRange: ga90 }),
    () => runSiteActionReport({ analyticsData, gaProperty, dimensionStatus, dateRange: gaToday }),
    () => runSiteActionReport({ analyticsData, gaProperty, dimensionStatus, dateRange: ga30 }),
    () => runSiteActionReport({ analyticsData, gaProperty, dimensionStatus, dateRange: ga90 }),
  ], { limit: GA_REPORT_CONCURRENCY });

  return {
    overview: overview.rows,
    overviewQuality: overview.quality,
    devices,
    countries,
    pages,
    downloads,
    siteConversions: {
      inquiryToday: siteInquiryToday, inquiry30: siteInquiry30, inquiry90: siteInquiry90,
      actionsToday: siteActionsToday, actions30: siteActions30, actions90: siteActions90,
    },
    french: {
      trafficToday: frenchTrafficToday,
      traffic30: frenchTraffic30,
      traffic90: frenchTraffic90,
      organicLandingToday: frenchOrganicLandingToday,
      organicLanding30: frenchOrganicLanding30,
      organicLanding90: frenchOrganicLanding90,
      inquiryToday: frenchOnly(siteInquiryToday),
      inquiry30: frenchOnly(siteInquiry30),
      inquiry90: frenchOnly(siteInquiry90),
      actionsToday: frenchOnly(siteActionsToday),
      actions30: frenchOnly(siteActions30),
      actions90: frenchOnly(siteActions90),
    },
  };
}

export async function collectWeeklyData({ analyticsData, gaProperty, searchConsole, gscSiteUrl, endDate }) {
  const periods = {};
  const approvedPages = new Set(parseInspectionUrls());
  let dimensions;
  // Share discovery across both weeks. A failed lookup affects only the two
  // controlled event reports. Other traffic and search requests still run.
  const eventOptions = async (dateRange) => {
    dimensions ??= getEventDimensionStatus({ analyticsData, gaProperty, dateRange });
    return { analyticsData, gaProperty, dateRange, dimensionStatus: await dimensions };
  };
  for (const [label, offset] of [['current', 0], ['previous', -7]]) {
    const gaWindow = makeWindow(addIsoDays(endDate, offset), 7);
    const gscWindow = makeWindow(addIsoDays(gaWindow.endDate, -SEARCH_CONSOLE_DELAY_DAYS), 7);
    const tasks = {
      gaOverview: () => runGaReport({ analyticsData, gaProperty, dateRange: gaWindow,
        metrics: ['activeUsers', 'sessions', 'screenPageViews', 'eventCount'], includeQuality: true }),
      gaDaily: () => runGaReport({ analyticsData, gaProperty, dateRange: gaWindow,
        dimensions: ['date'], metrics: ['screenPageViews', 'eventCount'], limit: 100, includeQuality: true }),
      gaChannels: () => runGaReport({ analyticsData, gaProperty, dateRange: gaWindow,
        dimensions: ['sessionDefaultChannelGroup'], metrics: ['sessions'], limit: 100, includeQuality: true }),
      gaEvents: () => runGaReport({ analyticsData, gaProperty, dateRange: gaWindow,
        dimensions: ['eventName'], metrics: ['eventCount'], limit: 100, includeQuality: true,
        dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: [...SITE_INQUIRY_EVENTS, ...SITE_ACTION_EVENTS, 'file_download'] } } } }),
      gaInquiries: async () => runSiteInquiryReport(await eventOptions(gaWindow)),
      gaActions: async () => runSiteActionReport(await eventOptions(gaWindow)),
      gscOverview: () => runSearchConsole({ searchConsole, gscSiteUrl, dateRange: gscWindow, dimensions: [], rowLimit: 1 }),
      gscCountries: () => runSearchConsole({ searchConsole, gscSiteUrl, dateRange: gscWindow,
        dimensions: ['country'], rowLimit: 25000, includeQuality: true }),
      gscPages: async () => {
        const report = await runSearchConsole({ searchConsole, gscSiteUrl, dateRange: gscWindow,
          dimensions: ['page'], rowLimit: 25000, includeQuality: true });
        // Never add arbitrary paths or inquiry query strings to this breakdown.
        // Keep the property overview separate from this canonical subset.
        const rows = report.rows.filter(({ page }) => approvedPages.has(page));
        return { rows, quality: { ...report.quality, excludedRows: report.rows.length - rows.length } };
      },
      gscMatched: () => runSearchConsole({ searchConsole, gscSiteUrl, dateRange: gscWindow,
        dimensions: ['query', 'country', 'device', 'page'], rowLimit: 25000, includeQuality: true }),
    };
    const entries = await runWithConcurrency(Object.entries(tasks).map(([name, run]) => async () => {
      try { return [name, { status: 'available', data: await run() }]; }
      catch { return [name, { status: 'unavailable' }]; }
    }), { limit: GA_REPORT_CONCURRENCY });
    periods[label] = { gaWindow, gscWindow, ...Object.fromEntries(entries) };
  }
  return { date: endDate, collectedAt: new Date().toISOString(), gaProperty, searchSite: gscSiteUrl, periods,
    caveats: ['GA4 uses the property time zone; GSC uses Pacific dates, three days earlier.',
      'Check calendarClosed and countsReliable separately. Recent closed days can still change.',
      'GSC page rows cover registered canonical pages. Excluded rows and absent rows must not be treated as zeros.',
      'GSC query rows omit anonymized queries and are not an additive attribution of property totals.',
      'No historical custom-dimension backfill or private inquiry quality is inferred.'] };
}

export async function collectGscData({ searchConsole, gscSiteUrl, gscDay, gsc30, gsc90 }) {
  const [
    searchOverview,
    searchQueries,
    searchCountries,
    searchPages,
    frenchSearchPage30,
    frenchSearchPage90,
    frenchSearchPageQuery30,
    frenchSearchPageQuery90,
    frenchSearchCountryQuery30,
    frenchSearchCountryQuery90,
  ] = await Promise.all([
    runSearchConsole({ searchConsole, gscSiteUrl, dateRange: gscDay, dimensions: [], rowLimit: 1 }),
    runSearchConsole({ searchConsole, gscSiteUrl, dateRange: gscDay, dimensions: ['query'], rowLimit: 20 }),
    runSearchConsole({ searchConsole, gscSiteUrl, dateRange: gscDay, dimensions: ['country'], rowLimit: 15 }),
    runSearchConsole({ searchConsole, gscSiteUrl, dateRange: gscDay, dimensions: ['page'], rowLimit: 20 }),
    runFrenchSearchReport({
      searchConsole,
      gscSiteUrl,
      dimensions: ['page'],
      rowLimit: 25_000,
      dateRange: gsc30,
    }),
    runFrenchSearchReport({
      searchConsole,
      gscSiteUrl,
      dimensions: ['page'],
      rowLimit: 25_000,
      dateRange: gsc90,
    }),
    runFrenchSearchReport({
      searchConsole,
      gscSiteUrl,
      dimensions: ['page', 'query'],
      rowLimit: 250,
      dateRange: gsc30,
    }),
    runFrenchSearchReport({
      searchConsole,
      gscSiteUrl,
      dimensions: ['page', 'query'],
      rowLimit: 500,
      dateRange: gsc90,
    }),
    runFrenchSearchReport({
      searchConsole,
      gscSiteUrl,
      dimensions: ['country', 'query'],
      rowLimit: 250,
      dateRange: gsc30,
    }),
    runFrenchSearchReport({
      searchConsole,
      gscSiteUrl,
      dimensions: ['country', 'query'],
      rowLimit: 500,
      dateRange: gsc90,
    }),
  ]);

  return {
    searchOverview,
    searchQueries,
    searchCountries,
    searchPages,
    french: {
      searchPage30: frenchSearchPage30,
      searchPage90: frenchSearchPage90,
      searchPageQuery30: frenchSearchPageQuery30,
      searchPageQuery90: frenchSearchPageQuery90,
      searchCountryQuery30: frenchSearchCountryQuery30,
      searchCountryQuery90: frenchSearchCountryQuery90,
    },
  };
}

function buildRawReportData({ ga4Result, gscResult, gaToday, ga30, ga90, gscDay, gsc30, gsc90 }) {
  const ga4 = ga4Result.status === 'fulfilled' ? ga4Result.value : {};
  const gsc = gscResult.status === 'fulfilled' ? gscResult.value : {};
  const searchPage30 = gsc.french?.searchPage30 || [];
  const searchPage90 = gsc.french?.searchPage90 || [];

  return {
    date: reportDate,
    searchDate: gscDay.endDate,
    siteConversions: ga4.siteConversions,
    sourceStatus: {
      ga4: ga4Result.status === 'fulfilled' ? 'available' : 'unavailable',
      gsc: gscResult.status === 'fulfilled' ? 'available' : 'unavailable',
    },
    overview: ga4.overview || [],
    overviewQuality: ga4.overviewQuality,
    devices: ga4.devices || [],
    countries: ga4.countries || [],
    pages: ga4.pages || [],
    downloads: ga4.downloads || [],
    searchOverview: gsc.searchOverview || [],
    searchQueries: gsc.searchQueries || [],
    searchCountries: gsc.searchCountries || [],
    searchPages: gsc.searchPages || [],
    french: {
      gaToday,
      ga30,
      ga90,
      gsc30,
      gsc90,
      trafficToday: ga4.french?.trafficToday || [],
      traffic30: ga4.french?.traffic30 || [],
      traffic90: ga4.french?.traffic90 || [],
      organicLandingToday: ga4.french?.organicLandingToday || [],
      organicLanding30: ga4.french?.organicLanding30 || [],
      organicLanding90: ga4.french?.organicLanding90 || [],
      inquiryToday: ga4.french?.inquiryToday || emptyControlledReport(),
      inquiry30: ga4.french?.inquiry30 || emptyControlledReport(),
      inquiry90: ga4.french?.inquiry90 || emptyControlledReport(),
      actionsToday: ga4.french?.actionsToday || emptyControlledReport(),
      actions30: ga4.french?.actions30 || emptyControlledReport(),
      actions90: ga4.french?.actions90 || emptyControlledReport(),
      searchPage30,
      searchPage90,
      searchPageQuery30: gsc.french?.searchPageQuery30 || [],
      searchPageQuery90: gsc.french?.searchPageQuery90 || [],
      searchCountryQuery30: gsc.french?.searchCountryQuery30 || [],
      searchCountryQuery90: gsc.french?.searchCountryQuery90 || [],
      priorityCoverage30: gscResult.status === 'fulfilled' ? buildPriorityCoverage(searchPage30) : [],
      priorityCoverage90: gscResult.status === 'fulfilled' ? buildPriorityCoverage(searchPage90) : [],
    },
  };
}

function frenchOnly({ verificationByForm: _siteOnly, ...report }) {
  return { ...report, rows: report.rows.filter((row) => row.eventName.startsWith('fr_') || row.eventName === 'language_switch') };
}

function emptyControlledReport() {
  return { controlledDimensionsAvailable: false, rows: [] };
}

export function buildPriorityCoverage(rows) {
  const grouped = new Map(
    FRENCH_PRIORITY_PAGES.map((page) => [
      normalizeCanonical(page),
      { page, clicks: 0, impressions: 0, weightedPosition: 0, returnedRows: 0 },
    ]),
  );

  for (const row of rows) {
    const group = grouped.get(normalizeCanonical(row.page));
    if (!group) continue;
    group.returnedRows += 1;
    const impressions = Number(row.impressions || 0);
    group.clicks += Number(row.clicks || 0);
    group.impressions += impressions;
    group.weightedPosition += Number(row.position || 0) * impressions;
  }

  return [...grouped.values()].map((row) => ({
    page: row.page,
    status: row.returnedRows > 0 ? 'returned' : 'not_returned',
    clicks: row.returnedRows > 0 ? row.clicks : null,
    impressions: row.returnedRows > 0 ? row.impressions : null,
    ctr: row.impressions > 0 ? row.clicks / row.impressions : null,
    position: row.impressions > 0 ? row.weightedPosition / row.impressions : null,
  }));
}

function normalizeCanonical(value = '') {
  return value.endsWith('/') ? value : `${value}/`;
}

function parseServiceAccount(value) {
  const raw = value.trim();
  const json = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
  return JSON.parse(json);
}

function createAuthClient() {
  if (
    process.env.GOOGLE_OAUTH_CLIENT_ID &&
    process.env.GOOGLE_OAUTH_CLIENT_SECRET &&
    process.env.GOOGLE_OAUTH_REFRESH_TOKEN
  ) {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_OAUTH_CLIENT_ID,
      process.env.GOOGLE_OAUTH_CLIENT_SECRET,
    );

    oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_OAUTH_REFRESH_TOKEN,
    });

    return oauth2Client;
  }

  const authConfig = { scopes };

  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    authConfig.credentials = parseServiceAccount(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  }

  return new google.auth.GoogleAuth(authConfig);
}

async function runGaReport({
  analyticsData,
  gaProperty,
  dimensions = [],
  metrics = [],
  limit = 10,
  dimensionFilter,
  dateRange = { startDate: reportDate, endDate: reportDate },
  includeQuality = false,
}) {
  const requestBody = {
    dateRanges: [{ startDate: dateRange.startDate, endDate: dateRange.endDate }],
    dimensions: dimensions.map((name) => ({ name })),
    metrics: metrics.map((name) => ({ name })),
    limit: String(limit),
    orderBys: includeQuality
      ? dimensions.map((dimensionName) => ({ dimension: { dimensionName } }))
      : metrics[0]
      ? [{ metric: { metricName: metrics[0] }, desc: true }]
      : undefined,
    dimensionFilter,
  };

  const allRows = [];
  const requestedAt = new Date();
  const quality = {
    requestedAt: requestedAt.toISOString(),
    rowCount: 0, returnedRows: 0, truncated: false,
    subjectToThresholding: false, dataLossFromOtherRow: false,
    sampled: false, dataTruncated: false, dataTruncationReasons: [], emptyReason: '', timeZone: '',
  };
  do {
    const response = await retryTransientRequest(
      () => analyticsData.properties.runReport({
        property: gaProperty,
        requestBody: includeQuality ? { ...requestBody, offset: String(allRows.length) } : requestBody,
      }),
      {
        attempts: GA_REPORT_RETRY_ATTEMPTS,
        baseDelayMs: GA_REPORT_RETRY_BASE_DELAY_MS,
      },
    );

    const page = response.data.rows || [];
    if (!includeQuality) return normalizeGaRows(page, dimensions, metrics);
    allRows.push(...page);
    const metadata = response.data.metadata || {};
    quality.rowCount = Number(response.data.rowCount ?? allRows.length);
    quality.returnedRows = allRows.length;
    quality.subjectToThresholding ||= metadata.subjectToThresholding === true;
    quality.dataLossFromOtherRow ||= metadata.dataLossFromOtherRow === true;
    quality.sampled ||= (metadata.samplingMetadatas || []).length > 0;
    quality.dataTruncated ||= (metadata.dataTruncationReasons || []).length > 0;
    for (const reason of metadata.dataTruncationReasons || []) {
      if (!quality.dataTruncationReasons.some(existing => JSON.stringify(existing) === JSON.stringify(reason))) {
        quality.dataTruncationReasons.push(reason);
      }
    }
    quality.emptyReason ||= metadata.emptyReason || '';
    quality.timeZone ||= metadata.timeZone || '';
    quality.truncated = allRows.length < quality.rowCount;
    if (!quality.truncated || page.length === 0 || allRows.length >= 10000) break;
  } while (true);
  Object.assign(quality, gaCalendarAtRequest(dateRange.endDate, quality.timeZone, requestedAt));
  quality.countsReliable = !quality.truncated && !quality.subjectToThresholding
    && !quality.dataLossFromOtherRow && !quality.sampled && !quality.dataTruncated && !quality.emptyReason;
  return { rows: normalizeGaRows(allRows, dimensions, metrics), quality };
}

async function runDownloadsReport({ analyticsData, gaProperty }) {
  const filter = {
    filter: {
      fieldName: 'eventName',
      stringFilter: {
        matchType: 'EXACT',
        value: 'file_download',
      },
    },
  };

  const candidates = [
    ['fileName', 'linkUrl', 'pagePathPlusQueryString'],
    ['linkUrl', 'pagePathPlusQueryString'],
    ['pagePathPlusQueryString'],
  ];

  for (const dimensions of candidates) {
    try {
      return await runGaReport({
        analyticsData,
        gaProperty,
        dimensions,
        metrics: ['eventCount', 'activeUsers'],
        limit: 20,
        dimensionFilter: filter,
      });
    } catch (error) {
      if (dimensions === candidates[candidates.length - 1]) throw error;
    }
  }

  return [];
}

function pathFilter(fieldName) {
  return {
    filter: {
      fieldName,
      stringFilter: {
        matchType: 'BEGINS_WITH',
        value: FRENCH_PREFIX,
        caseSensitive: false,
      },
    },
  };
}

function andFilter(expressions) {
  return { andGroup: { expressions } };
}

async function runFrenchTrafficReport({ analyticsData, gaProperty, dateRange }) {
  return runGaReport({
    analyticsData,
    gaProperty,
    metrics: ['activeUsers', 'sessions', 'engagedSessions', 'engagementRate'],
    dimensionFilter: pathFilter('pagePathPlusQueryString'),
    dateRange,
  });
}

async function runFrenchOrganicLandingReport({ analyticsData, gaProperty, dateRange }) {
  return runGaReport({
    analyticsData,
    gaProperty,
    dimensions: ['landingPagePlusQueryString'],
    metrics: ['activeUsers', 'sessions', 'engagedSessions', 'engagementRate'],
    limit: 100,
    dimensionFilter: andFilter([
      pathFilter('landingPagePlusQueryString'),
      {
        filter: {
          fieldName: 'sessionDefaultChannelGroup',
          stringFilter: {
            matchType: 'EXACT',
            value: 'Organic Search',
            caseSensitive: false,
          },
        },
      },
    ]),
    dateRange,
  });
}

async function probeEventDimensions({ analyticsData, gaProperty, dateRange, dimensions }) {
  const available = [];
  const missing = [];
  // Validate one dimension at a time, so a stale or unavailable metadata response
  // cannot cause an unrelated, valid result dimension to be discarded.
  for (const dimension of dimensions) {
    try {
      await runGaReport({ analyticsData, gaProperty, dateRange,
        dimensions: ['eventName', dimension], metrics: ['eventCount'], limit: 1,
        dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: SITE_INQUIRY_EVENTS } } },
      });
      available.push(dimension);
    } catch (error) {
      if (!isMissingCustomDimensionError(error)) throw error;
      missing.push(dimension);
    }
  }
  return { lookupStatus: 'query_validated', available, missing };
}

async function getEventDimensionStatus({ analyticsData, gaProperty, dateRange }) {
  const expected = SITE_EVENT_DIMENSIONS.filter((name) => name.startsWith('customEvent:'));
  try {
    const response = await retryTransientRequest(() => analyticsData.properties.getMetadata({
      name: `${gaProperty}/metadata`,
    }));
    if (!Array.isArray(response.data.dimensions)) throw new Error('Missing metadata response');
    const names = new Set(response.data.dimensions.map(({ apiName }) => apiName));
    const optional = ['customEvent:source_page', 'customEvent:challenge_reason'].filter((name) => names.has(name));
    return {
      lookupStatus: 'available',
      available: expected.filter((name) => names.has(name)),
      optional,
      missing: expected.filter((name) => !names.has(name)),
    };
  } catch {
    // A metadata failure alone says nothing about definition availability.
    // Independently validate each dimension through the reporting endpoint.
    return probeEventDimensions({ analyticsData, gaProperty, dateRange, dimensions: expected });
  }
}

async function runControlledEventReport({ analyticsData, gaProperty, dimensionStatus, dateRange, events, customDimensions }) {
  const optional = (dimensionStatus.optional || []).filter((name) =>
    name !== 'customEvent:challenge_reason' || events === SITE_INQUIRY_EVENTS);
  let selected = [...customDimensions.filter((name) => dimensionStatus.available.includes(name)), ...optional];
  const options = {
    analyticsData, gaProperty, dateRange,
    metrics: ['eventCount'], limit: 100, includeQuality: true,
    dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: events, caseSensitive: true } } },
  };
  let report;
  let lookupStatus = dimensionStatus.lookupStatus;
  try {
    report = await runGaReport({ ...options, dimensions: ['eventName', ...selected] });
  } catch (error) {
    if (!isMissingCustomDimensionError(error) || selected.length === 0) throw error;
    const verified = await probeEventDimensions({ analyticsData, gaProperty, dateRange, dimensions: selected });
    selected = verified.available;
    lookupStatus = verified.lookupStatus;
    report = await runGaReport({ ...options, dimensions: ['eventName', ...selected] });
  }
  return {
    controlledDimensionsAvailable: customDimensions.every((name) => selected.includes(name)),
    resultDimensionAvailable: selected.includes('customEvent:result'),
    dimensionStatus: {
      lookupStatus,
      available: selected,
      missing: customDimensions.filter((name) => !selected.includes(name)),
    },
    quality: report.quality,
    rows: report.rows,
  };
}

async function runSiteInquiryReport(options) {
  const report = await runControlledEventReport({
    ...options, events: SITE_INQUIRY_EVENTS,
    customDimensions: SITE_EVENT_DIMENSIONS.filter((name) => name !== 'eventName'),
  });
  const rows = normalizeInquiryRows(report.rows);
  const issues = rows.filter(row => row.eventName === 'inquiry_verification_issue');
  const total = issues.reduce((n, row) => n + Number(row.eventCount), 0);
  if (!report.quality.countsReliable || !Number.isSafeInteger(total) || total <= 0) {
    return { ...report, rows };
  }
  const verificationByForm = await verificationBreakdown(options, total);
  return { ...report, rows, verificationByForm };
}

// Both forms emit the same event. The referring product or source_page can
// differ from the page hosting the form. Keep arbitrary paths out of the report.
async function verificationBreakdown({ analyticsData, gaProperty, dateRange }, expected) {
  let result;
  try {
    result = await runGaReport({
      analyticsData, gaProperty, dateRange,
      dimensions: ['hostName', 'pagePath'], metrics: ['eventCount'], limit: 100, includeQuality: true,
      dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: {
        matchType: 'EXACT', value: 'inquiry_verification_issue', caseSensitive: true,
      } } },
    });
  } catch {
    // A missing optional split must leave the main inquiry totals available.
    return { status: 'unavailable' };
  }
  const { quality } = result;
  if (!quality.countsReliable) return { status: 'limited', quality };
  const counts = {};
  let observed = 0;
  const host = new URL(SITE_ORIGIN).hostname;
  for (const row of result.rows) {
    const n = Number(row.eventCount);
    if (!Number.isSafeInteger(n) || n <= 0) return { status: 'limited', quality };
    const form = row.hostName !== host ? 'unknown'
      : row.pagePath === '/' ? 'en' : row.pagePath === FRENCH_PREFIX ? 'fr' : 'unknown';
    counts[form] = (counts[form] || 0) + n;
    observed += n;
  }
  if (observed !== expected) return { status: 'unmatched', quality };
  return { status: 'available', counts, quality };
}

function normalizeInquiryRows(rows) {
  return rows.map((row) => ({
    eventName: row.eventName,
    productCategory: row['customEvent:product_category'] || '',
    productId: row['customEvent:product_id'] || '',
    buyerType: row['customEvent:buyer_type'] || '',
    result: row['customEvent:result'] || '',
    sourcePage: row['customEvent:source_page'] || '',
    challengeReason: row['customEvent:challenge_reason'] || '',
    eventCount: row.eventCount || '0',
  }));
}

async function runSiteActionReport(options) {
  const report = await runControlledEventReport({
    ...options, events: SITE_ACTION_EVENTS,
    customDimensions: ['customEvent:product_id', 'customEvent:product_category', 'customEvent:buyer_type'],
  });
  return {
    ...report,
    rows: report.rows.map((row) => ({
      eventName: row.eventName,
      productId: row['customEvent:product_id'] || '',
      productCategory: row['customEvent:product_category'] || '',
      buyerType: row['customEvent:buyer_type'] || '',
      sourcePage: row['customEvent:source_page'] || '',
      eventCount: row.eventCount || '0',
    })),
  };
}

function isMissingCustomDimensionError(error) {
  const status = Number(error?.response?.status ?? error?.status ?? error?.code);
  const message = formatError(error).toLowerCase();
  return status === 400 && /custom.?dimension|customevent:|not a valid dimension/.test(message);
}

function normalizeGaRows(rows, dimensions, metrics) {
  return rows.map((row) => {
    const item = {};
    dimensions.forEach((name, index) => {
      item[name] = row.dimensionValues?.[index]?.value || '';
    });
    metrics.forEach((name, index) => {
      item[name] = row.metricValues?.[index]?.value || '0';
    });
    return item;
  });
}

async function runSearchConsole({
  searchConsole,
  gscSiteUrl,
  dimensions,
  rowLimit,
  dateRange = { startDate: reportDate, endDate: reportDate },
  dimensionFilterGroups,
  includeQuality = false,
}) {
  const allRows = [];
  let page;
  do {
    const response = await searchConsole.searchanalytics.query({
      siteUrl: gscSiteUrl,
      requestBody: {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        dimensions,
        dimensionFilterGroups,
        rowLimit,
        startRow: allRows.length,
        dataState: 'final',
      },
    });

    page = response.data.rows || [];
    allRows.push(...page);
  } while (includeQuality && page.length === rowLimit && allRows.length < 50000);
  const rows = allRows.map((row) => {
    const item = {
      clicks: row.clicks || 0,
      impressions: row.impressions || 0,
      ctr: row.ctr || 0,
      position: row.position || 0,
    };
    dimensions.forEach((name, index) => {
      item[name] = row.keys?.[index] || '';
    });
    return item;
  });
  return includeQuality ? { rows, quality: {
    returnedRows: rows.length, capped: page.length === rowLimit && allRows.length >= 50000,
    queryAnonymization: dimensions.includes('query'), dataState: 'final', timeZone: 'America/Los_Angeles',
  } } : rows;
}

async function runFrenchSearchReport({
  searchConsole,
  gscSiteUrl,
  dimensions,
  rowLimit,
  dateRange,
}) {
  return runSearchConsole({
    searchConsole,
    gscSiteUrl,
    dimensions,
    rowLimit,
    dateRange,
    dimensionFilterGroups: [
      {
        groupType: 'and',
        filters: [
          {
            dimension: 'page',
            operator: 'contains',
            expression: FRENCH_SITE_PREFIX,
          },
        ],
      },
    ],
  });
}

function createFixtureData() {
  const gaToday = makeWindow(reportDate, 1);
  const ga30 = makeWindow(reportDate, 30);
  const ga90 = makeWindow(reportDate, 90);
  const gsc30 = makeWindow(addIsoDays(reportDate, -SEARCH_CONSOLE_DELAY_DAYS), 30);
  const gsc90 = makeWindow(addIsoDays(reportDate, -SEARCH_CONSOLE_DELAY_DAYS), 90);
  const inquiry30 = {
    controlledDimensionsAvailable: true,
    rows: [
      {
        eventName: 'fr_quote_start',
        productCategory: 'electricity',
        productId: 'ca168-sts',
        buyerType: 'distributor',
        result: '',
        eventCount: '5',
      },
      {
        eventName: 'fr_quote_submit',
        productCategory: 'water',
        productId: 'water-ultrasonic',
        buyerType: 'integrator',
        result: 'success',
        eventCount: '2',
      },
      {
        eventName: 'fr_quote_submit',
        productCategory: 'electricity',
        productId: 'ca168-sts',
        buyerType: 'utility',
        result: 'server_error',
        eventCount: '1',
      },
    ],
  };

  return {
    date: reportDate,
    sourceStatus: { ga4: 'available', gsc: 'available' },
    overview: [{ activeUsers: '19', sessions: '24', screenPageViews: '45', eventCount: '78' }],
    devices: [
      { deviceCategory: 'desktop', activeUsers: '12' },
      { deviceCategory: 'mobile', activeUsers: '7' },
    ],
    countries: [{ country: 'Senegal', activeUsers: '4', sessions: '5', screenPageViews: '11' }],
    pages: [{ pagePathPlusQueryString: '/', screenPageViews: '14', activeUsers: '10', averageSessionDuration: '63.2' }],
    downloads: [{ fileName: '/specs/energy-meter/CA168.pdf', eventCount: '2', activeUsers: '2' }],
    searchOverview: [{ clicks: 2, impressions: 40, ctr: 0.05, position: 7.2 }],
    searchQueries: [{ query: 'sts prepaid meter', clicks: 2, impressions: 40, ctr: 0.05, position: 7.2 }],
    searchCountries: [{ country: 'sen', clicks: 1, impressions: 12, ctr: 0.0833, position: 6.4 }],
    searchPages: [{ page: 'https://calinmeters.com/', clicks: 2, impressions: 32, ctr: 0.0625, position: 8.1 }],
    french: {
      gaToday,
      ga30,
      ga90,
      gsc30,
      gsc90,
      trafficToday: [{ activeUsers: '3', sessions: '3', engagedSessions: '3', engagementRate: '1' }],
      traffic30: [{ activeUsers: '8', sessions: '11', engagedSessions: '7', engagementRate: '0.6364' }],
      traffic90: [{ activeUsers: '14', sessions: '22', engagedSessions: '15', engagementRate: '0.6818' }],
      organicLandingToday: [],
      organicLanding30: [
        {
          landingPagePlusQueryString: '/fr/',
          activeUsers: '3',
          sessions: '4',
          engagedSessions: '3',
          engagementRate: '0.75',
        },
        {
          landingPagePlusQueryString: '/fr/produits/compteur-electricite-prepaye-sts/',
          activeUsers: '2',
          sessions: '3',
          engagedSessions: '2',
          engagementRate: '0.6667',
        },
        {
          landingPagePlusQueryString: '/fr/produits/ca168-compteur-electricite-prepaye-sts/',
          activeUsers: '1',
          sessions: '2',
          engagedSessions: '1',
          engagementRate: '0.5',
        },
      ],
      organicLanding90: [
        {
          landingPagePlusQueryString: '/fr/',
          activeUsers: '6',
          sessions: '9',
          engagedSessions: '6',
          engagementRate: '0.6667',
        },
        {
          landingPagePlusQueryString: '/fr/produits/compteur-eau-prepaye-sts/',
          activeUsers: '4',
          sessions: '7',
          engagedSessions: '5',
          engagementRate: '0.7143',
        },
        {
          landingPagePlusQueryString: '/fr/produits/ca568-compteur-eau-prepaye-ultrasonique/',
          activeUsers: '3',
          sessions: '4',
          engagedSessions: '3',
          engagementRate: '0.75',
        },
      ],
      inquiryToday: {
        controlledDimensionsAvailable: true,
        rows: [inquiry30.rows[1]],
      },
      inquiry30,
      inquiry90: {
        controlledDimensionsAvailable: true,
        rows: [
          ...inquiry30.rows,
          {
            eventName: 'fr_quote_submit',
            productCategory: 'electricity',
            productId: 'ca368-sts',
            buyerType: 'engineering_company',
            result: 'success',
            eventCount: '3',
          },
        ],
      },
      actionsToday: {
        controlledDimensionsAvailable: true,
        rows: [
          { eventName: 'fr_whatsapp_click', productId: '', eventCount: '1' },
          { eventName: 'language_switch', productId: '', eventCount: '2' },
        ],
      },
      actions30: {
        controlledDimensionsAvailable: true,
        rows: [
          { eventName: 'fr_whatsapp_click', productId: '', eventCount: '4' },
          { eventName: 'fr_email_click', productId: 'ca168-sts', eventCount: '2' },
          { eventName: 'fr_specification_download', productId: 'ca168-sts', eventCount: '3' },
          { eventName: 'language_switch', productId: '', eventCount: '6' },
        ],
      },
      actions90: {
        controlledDimensionsAvailable: true,
        rows: [
          { eventName: 'fr_whatsapp_click', productId: '', eventCount: '9' },
          { eventName: 'fr_email_click', productId: 'water-ultrasonic', eventCount: '5' },
          { eventName: 'fr_specification_download', productId: 'water-ultrasonic', eventCount: '7' },
          { eventName: 'language_switch', productId: '', eventCount: '14' },
        ],
      },
      searchPage30: [
        {
          page: 'https://calinmeters.com/fr/',
          clicks: 2,
          impressions: 31,
          ctr: 0.0645,
          position: 8.7,
        },
        {
          page: 'https://calinmeters.com/fr/produits/compteur-electricite-prepaye-sts/',
          clicks: 1,
          impressions: 23,
          ctr: 0.0435,
          position: 9.6,
        },
      ],
      searchPage90: [
        {
          page: 'https://calinmeters.com/fr/',
          clicks: 5,
          impressions: 82,
          ctr: 0.061,
          position: 10.3,
        },
        {
          page: 'https://calinmeters.com/fr/produits/compteur-eau-prepaye-sts/',
          clicks: 2,
          impressions: 53,
          ctr: 0.0377,
          position: 11.8,
        },
      ],
      searchPageQuery30: [
        {
          page: 'https://calinmeters.com/fr/',
          query: 'compteur prépayé sts',
          clicks: 2,
          impressions: 28,
          ctr: 0.0714,
          position: 8.5,
        },
        {
          page: 'https://calinmeters.com/fr/produits/compteur-electricite-prepaye-sts/',
          query: 'compteur électrique prépayé',
          clicks: 1,
          impressions: 19,
          ctr: 0.0526,
          position: 9.2,
        },
      ],
      searchPageQuery90: [
        {
          page: 'https://calinmeters.com/fr/',
          query: 'compteur prépayé sts',
          clicks: 4,
          impressions: 71,
          ctr: 0.0563,
          position: 10.1,
        },
        {
          page: 'https://calinmeters.com/fr/produits/compteur-eau-prepaye-sts/',
          query: 'compteur eau prépayé',
          clicks: 2,
          impressions: 46,
          ctr: 0.0435,
          position: 11.4,
        },
      ],
      searchCountryQuery30: [
        {
          country: 'sen',
          query: 'compteur électrique prépayé',
          clicks: 1,
          impressions: 11,
          ctr: 0.0909,
          position: 7.6,
        },
        {
          country: 'civ',
          query: 'compteur eau prépayé',
          clicks: 1,
          impressions: 9,
          ctr: 0.1111,
          position: 8.2,
        },
      ],
      searchCountryQuery90: [
        {
          country: 'tgo',
          query: 'compteur prépayé sts',
          clicks: 2,
          impressions: 26,
          ctr: 0.0769,
          position: 9.8,
        },
        {
          country: 'hti',
          query: 'compteur électrique prépayé',
          clicks: 0,
          impressions: 14,
          ctr: 0,
          position: 13.1,
        },
      ],
    },
  };
}

function assertFixtureReport(report) {
  if (FRENCH_PRIORITY_PAGES.length !== 11) {
    throw new Error(`Fixture expected 11 French priority routes, received ${FRENCH_PRIORITY_PAGES.length}.`);
  }

  const requiredText = [
    '# CalinMeters 网站日报',
    '数据状态：',
    '## 核心指标',
    '## 热门搜索词',
    '## 热门页面',
    '## 国家/地区',
    '## 设备',
    '## 法语市场',
    '## 转化',
    '## PDF 下载',
    '**提示：**',
  ];
  const missing = requiredText.filter((text) => !report.includes(text));

  if (missing.length > 0) {
    throw new Error(`Fixture report is missing required summary sections: ${missing.join(', ')}`);
  }

  const bannedText = ['| ---', '_No data._', 'activeUsers', 'pagePathPlusQueryString', 'fr_quote_submit'];
  const present = bannedText.filter((text) => report.includes(text));
  if (present.length > 0) {
    throw new Error(`Fixture report contains banned technical output: ${present.join(', ')}`);
  }

  if (report.split('\n').filter(Boolean).length > 50) {
    throw new Error('Fixture report exceeds the 50-line summary target.');
  }
}

async function writeReport(fileName, content) {
  const outDir = path.resolve('reports');
  await fs.mkdir(outDir, { recursive: true });
  const outFile = path.join(outDir, fileName);
  await fs.writeFile(outFile, content);
  return outFile;
}

async function writeRawReport(fileName, content) {
  return writeReport(fileName, `${JSON.stringify(content, null, 2)}\n`);
}

function renderFailureNotice() {
  return `# CalinMeters 网站日报生成失败 | ${reportDate}

**数据日期：** ${reportDate}
**数据状态：** ❌ GA4 / GSC 数据获取失败

**提示：** 请查看 GitHub Actions 日志确认 Google 授权或 API 状态，修复后重新运行日报。
`;
}

function formatError(error) {
  const parts = [
    error?.message,
    error?.response?.data?.error,
    error?.response?.data?.error_description,
    error?.cause?.message,
  ].filter(Boolean);

  return parts.length > 0 ? [...new Set(parts)].join('\n') : String(error);
}

async function sendFeishu(markdown) {
  const response = await fetch(process.env.FEISHU_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildFeishuCard(markdown)),
  });

  if (!response.ok) {
    throw new Error(`Failed to send Feishu webhook: ${response.status} ${await response.text()}`);
  }
}

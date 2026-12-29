import path from 'node:path';

const SITE_ORIGIN = 'https://calinmeters.com';
const TOP_SEARCH_TERMS = 5;
const TOP_PAGES = 5;
const TOP_COUNTRIES = 5;
const TOP_DOWNLOADS = 3;
const FAILED_SOURCE_STATES = new Set(['error', 'failed', 'unavailable']);
const FRENCH_ERROR_RESULTS = new Set([
  'validation_error',
  'challenge_error',
  'rate_limited',
  'server_error',
]);

export function buildDailyReportData(raw = {}) {
  const sources = {
    ga4: isSourceAvailable(raw.sourceStatus?.ga4),
    gsc: isSourceAvailable(raw.sourceStatus?.gsc),
  };
  const overview = rows(raw.overview)[0] || null;
  const trafficNote = sources.ga4 ? gaTrafficNote(raw.overviewQuality) : '';
  const searchOverview = getSearchOverview(raw);
  const downloads = buildDownloads(raw.downloads);
  const french = buildFrenchSummary(raw.french, sources.ga4);
  const conversions = buildConversions({
    date: raw.date,
    french,
    site: raw.siteConversions,
    downloadCount: downloads.total,
    ga4Available: sources.ga4,
  });

  const report = {
    date: cleanText(raw.date) || '日期未知',
    searchDate: cleanText(raw.searchDate) || '历史报告未记录',
    sources,
    trafficNote,
    status: trafficNote ? '⚠️ GA4 暂报 / ' + (sources.gsc ? 'GSC 已返回' : 'GSC 暂不可用') : buildStatus(sources, {
      ga4: Boolean(overview),
      gsc: Boolean(searchOverview) && raw.searchOverviewAvailable !== false,
    }),
    traffic: sources.ga4 && overview
      ? {
          users: number(overview.activeUsers),
          sessions: number(overview.sessions),
          views: number(overview.screenPageViews),
          events: number(overview.eventCount),
        }
      : null,
    search: sources.gsc && raw.searchOverviewAvailable !== false ? searchOverview : null,
    searchTerms: buildSearchTerms(raw.searchQueries),
    pages: buildPages(raw.pages, raw.searchPages),
    countries: buildCountries(raw.countries),
    devices: buildDevices(raw.devices),
    french,
    conversions,
    downloads: downloads.items,
  };

  report.hint = buildHint(report);
  return report;
}

export function formatDailyReport(data) {
  const sections = [
    `# CalinMeters 网站日报 | ${data.date}`,
    `**数据日期：** ${data.date}\n**数据状态：** ${data.status}`,
    renderCore(data),
    renderSearchTerms(data),
    renderPages(data.pages),
    renderCountries(data.countries),
    renderDevices(data.devices),
    renderFrench(data.french),
    renderConversions(data),
    renderDownloads(data.downloads),
    `**提示：** ${data.hint}`,
  ].filter(Boolean);

  return `${sections.join('\n\n')}\n`;
}

export function buildFeishuCard(report) {
  const [heading = '# CalinMeters 网站日报', ...contentLines] = String(report).trim().split('\n');
  const title = heading.replace(/^#\s*/, '').trim();

  return {
    msg_type: 'interactive',
    card: {
      schema: '2.0',
      config: {
        update_multi: true,
      },
      body: {
        direction: 'vertical',
        padding: '12px 12px 12px 12px',
        elements: [
          {
            tag: 'markdown',
            content: contentLines.join('\n').trim(),
            text_align: 'left',
            text_size: 'normal_v2',
            margin: '0px 0px 0px 0px',
          },
        ],
      },
      header: {
        title: {
          tag: 'plain_text',
          content: title,
        },
        template: 'blue',
        padding: '12px 12px 12px 12px',
      },
    },
  };
}

function isSourceAvailable(state) {
  return !FAILED_SOURCE_STATES.has(String(state || 'available').toLowerCase());
}

function buildStatus(sources, summaries) {
  if (sources.ga4 && sources.gsc) {
    return summaries.ga4 && summaries.gsc
      ? '✅ GA4 / GSC 正常'
      : '⚠️ GA4 / GSC 已返回；部分汇总暂无数据';
  }
  if (sources.ga4) return '⚠️ GA4 正常 / GSC 暂不可用';
  if (sources.gsc) return '⚠️ GA4 暂不可用 / GSC 正常';
  return '❌ GA4 / GSC 均不可用';
}

function getSearchOverview(raw) {
  const explicit = rows(raw.searchOverview)[0];
  if (explicit) return normalizeSearchSummary(explicit);

  return null;
}

function normalizeSearchSummary(row) {
  const clicks = number(row.clicks);
  const impressions = number(row.impressions);
  return {
    clicks,
    impressions,
    ctr: row.ctr === undefined ? (impressions > 0 ? clicks / impressions : 0) : number(row.ctr),
    position: number(row.position),
  };
}

function buildSearchTerms(value) {
  return rows(value)
    .filter((row) => cleanText(row.query))
    .map((row) => ({
      term: cleanText(row.query),
      clicks: number(row.clicks),
      impressions: number(row.impressions),
      position: number(row.position),
    }))
    .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions || a.position - b.position)
    .slice(0, TOP_SEARCH_TERMS);
}

function buildPages(gaPages, gscPages) {
  const grouped = new Map();

  for (const row of rows(gaPages)) {
    const page = normalizePage(row.pagePathPlusQueryString);
    if (!page) continue;
    const item = grouped.get(page) || emptyPage(page);
    item.views += number(row.screenPageViews);
    item.users += number(row.activeUsers);
    grouped.set(page, item);
  }

  for (const row of rows(gscPages)) {
    const page = normalizePage(row.page);
    if (!page) continue;
    const item = grouped.get(page) || emptyPage(page);
    item.clicks += number(row.clicks);
    item.impressions += number(row.impressions);
    grouped.set(page, item);
  }

  return [...grouped.values()]
    .sort((a, b) => b.views - a.views || b.impressions - a.impressions || b.clicks - a.clicks)
    .slice(0, TOP_PAGES);
}

function emptyPage(page) {
  return { page, views: 0, users: 0, clicks: 0, impressions: 0 };
}

function normalizePage(value) {
  const input = cleanText(value);
  if (!input) return '';

  try {
    const parsed = new URL(input, SITE_ORIGIN);
    return parsed.pathname || '/';
  } catch {
    const pathname = input.split('?')[0].split('#')[0];
    return pathname.startsWith('/') ? pathname : `/${pathname}`;
  }
}

function buildCountries(value) {
  return rows(value)
    .filter((row) => cleanText(row.country) && cleanText(row.country) !== '(not set)')
    .map((row) => ({
      country: cleanText(row.country),
      users: number(row.activeUsers),
      views: number(row.screenPageViews),
    }))
    .sort((a, b) => b.users - a.users)
    .slice(0, TOP_COUNTRIES);
}

function buildDevices(value) {
  const devices = rows(value)
    .filter((row) => cleanText(row.deviceCategory))
    .map((row) => ({
      name: formatDevice(row.deviceCategory),
      users: number(row.activeUsers),
    }))
    .filter((row) => row.users > 0)
    .sort((a, b) => b.users - a.users);
  const total = devices.reduce((sum, row) => sum + row.users, 0);

  return devices.map((row) => ({
    ...row,
    percentage: total > 0 ? row.users / total : 0,
  }));
}

function formatDevice(value) {
  const normalized = cleanText(value).toLowerCase();
  const labels = {
    desktop: 'Desktop',
    mobile: 'Mobile',
    tablet: 'Tablet',
    'smart tv': 'Smart TV',
  };
  return labels[normalized] || normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function buildDownloads(value) {
  const grouped = new Map();

  for (const row of rows(value)) {
    const name = getDownloadName(row.fileName, row.linkUrl);
    if (!name) continue;
    grouped.set(name, (grouped.get(name) || 0) + number(row.eventCount));
  }

  const allItems = [...grouped.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return {
    total: allItems.reduce((sum, item) => sum + item.count, 0),
    items: allItems.slice(0, TOP_DOWNLOADS),
  };
}

function getDownloadName(fileName, linkUrl) {
  for (const candidate of [fileName, linkUrl]) {
    const input = cleanText(candidate);
    if (!input) continue;
    try {
      const pathname = new URL(input, SITE_ORIGIN).pathname;
      const name = path.posix.basename(decodeURIComponent(pathname));
      if (name) return name;
    } catch {
      const name = path.posix.basename(input.split('?')[0]);
      if (name) return name;
    }
  }
  return '';
}

function buildFrenchSummary(value, ga4Available) {
  if (!ga4Available) return null;
  const french = value || {};
  const todayTraffic = rows(french.trafficToday)[0] || {};
  const traffic30 = rows(french.traffic30)[0] || {};
  const traffic90 = rows(french.traffic90)[0] || {};
  const inquiry = summarizeInquiry(french.inquiryToday);
  const inquiry30 = summarizeInquiry(french.inquiry30);
  const todayActions = summarizeActions(french.actionsToday);
  const actions30 = summarizeActions(french.actions30);
  const actions90 = summarizeActions(french.actions90);
  const summary = {
    todayUsers: number(todayTraffic.activeUsers),
    todaySessions: number(todayTraffic.sessions),
    todayEngagementRate: number(todayTraffic.engagementRate),
    organicSessionsToday: sum(rows(french.organicLandingToday), 'sessions'),
    inquiryStarts: inquiry.starts,
    inquirySuccesses: inquiry.successes,
    inquiryAttempts: inquiry.attempts,
    inquirySuccessKnown: inquiry.successKnown,
    inquiryStarts30: inquiry30.starts,
    inquiryAttempts30: inquiry30.attempts,
    inquirySuccesses30: inquiry30.successes,
    inquirySuccessKnown30: inquiry30.successKnown,
    whatsapp: todayActions.whatsapp,
    email: todayActions.email,
    pdf: todayActions.pdf,
    languageSwitchesToday: todayActions.languageSwitches,
    users30: number(traffic30.activeUsers),
    users90: number(traffic90.activeUsers),
    languageSwitches30: actions30.languageSwitches,
    languageSwitches90: actions90.languageSwitches,
  };

  const hasValue = Object.entries(summary).some(([key, item]) => {
    if (key === 'inquirySuccessKnown') return false;
    return typeof item === 'number' && item > 0;
  });
  return hasValue ? summary : null;
}

function summarizeInquiry(value) {
  const data = value || {};
  const summary = rows(data.rows).reduce(
    (result, row) => {
      const count = number(row.eventCount);
      if (['fr_quote_start', 'contact_form_start'].includes(row.eventName)) result.starts += count;
      if (['fr_quote_submit', 'contact_form_submit'].includes(row.eventName)) {
        result.attempts += count;
        if (cleanText(row.result).toLowerCase() === 'success') result.successes += count;
        if (FRENCH_ERROR_RESULTS.has(cleanText(row.result).toLowerCase())) result.errors += count;
      }
      return result;
    },
    { starts: 0, attempts: 0, successes: 0, errors: 0 },
  );

  return {
    ...summary,
    resultDimensionAvailable: data.resultDimensionAvailable ?? data.controlledDimensionsAvailable === true,
    dimensionStatus: data.dimensionStatus,
    countsReliable: data.quality?.countsReliable ?? null,
    quality: data.quality,
    successKnown: (data.resultDimensionAvailable ?? data.controlledDimensionsAvailable === true)
      && (summary.attempts > 0 || !unconfirmedCalendar(data.quality))
      && data.quality?.countsReliable !== false && rows(data.rows).every((row) =>
      !['fr_quote_submit', 'contact_form_submit'].includes(row.eventName) ||
      row.result === 'success' || FRENCH_ERROR_RESULTS.has(row.result)),
  };
}

function summarizeActions(value) {
  const summary = { cta: null, whatsapp: 0, email: 0, pdf: 0, languageSwitches: 0 };
  for (const row of rows(value?.rows)) {
    const count = number(row.eventCount);
    if (row.eventName === 'inquiry_cta_click') summary.cta = (summary.cta || 0) + count;
    if (['fr_whatsapp_click', 'whatsapp_click'].includes(row.eventName)) summary.whatsapp += count;
    if (['fr_email_click', 'email_click'].includes(row.eventName)) summary.email += count;
    if (row.eventName === 'fr_specification_download') summary.pdf += count;
    if (row.eventName === 'language_switch') summary.languageSwitches += count;
  }
  return summary;
}

// Preserve the existing display for historic reports without calendar metadata.
function unconfirmedCalendar(quality) {
  return quality?.calendarClosed === false || quality?.calendarClosed === null;
}

// A reliable empty row set implies zero only for full days after the CTA rollout.
function quoteClicks(report, date, fullWindowFrom) {
  if (!Array.isArray(report?.rows) || report.quality?.countsReliable === false) return null;
  const complete = date >= fullWindowFrom && report.quality?.countsReliable === true && !unconfirmedCalendar(report.quality);
  return summarizeActions(report).cta ?? (complete ? 0 : null);
}

function buildConversions({ date, french, site, downloadCount, ga4Available }) {
  if (!ga4Available) return null;
  const inquiry = summarizeInquiry(site?.inquiryToday);
  const actions = summarizeActions(site?.actionsToday);
  return {
    scope: site ? 'all' : 'french_only',
    recent30: site ? summarizeInquiry(site.inquiry30) : null,
    recent90: site ? summarizeInquiry(site.inquiry90) : null,
    inquiries: site ? (inquiry.successKnown ? inquiry.successes : null)
      : (french?.inquirySuccessKnown ? french.inquirySuccesses : null),
    starts: site ? inquiry.starts : null,
    verificationIssues: inquiry.countsReliable === false ? null
      : sum(rows(site?.inquiryToday?.rows).filter((row) => row.eventName === 'inquiry_verification_issue'), 'eventCount'),
    verificationByForm: site?.inquiryToday?.verificationByForm,
    attempts: site ? inquiry.attempts : null,
    errors: site && inquiry.successKnown ? inquiry.errors : null,
    dimensionStatus: inquiry.dimensionStatus,
    countsReliable: inquiry.countsReliable,
    ctaToday: quoteClicks(site?.actionsToday, date, '2026-12-14'),
    cta30: quoteClicks(site?.actions30, date, '2027-01-12'),
    actionsLimited: [site?.actionsToday, site?.actions30].some((value) => value?.quality?.countsReliable === false),
    whatsapp: site ? actions.whatsapp : french?.whatsapp || 0,
    email: site ? actions.email : french?.email || 0,
    unclassifiedContacts: sum(rows(site?.actionsToday?.rows).filter((row) => row.eventName === 'contact_click'), 'eventCount'),
    downloads: downloadCount,
  };
}

function gaTrafficNote(quality) {
  if (!quality) return ''; // Older artifacts have no calendar metadata.
  if (quality.calendarClosed === false) {
    return '采集时 GA4 属性时区的统计日尚未结束，流量和转化只覆盖当时已返回的部分。';
  }
  if (quality.calendarClosed !== true) return '无法确认 GA4 属性时区的统计日是否已结束，流量和转化暂作参考。';
  if (quality.countsReliable === false) return 'GA4 总量受数据质量限制，流量和转化需要复核。';
  return '';
}

function buildHint(data) {
  if (data.trafficNote) return '请在统计日结束、数据更新后再比较流量与转化。';
  if (!data.sources.ga4 || !data.sources.gsc) {
    return '部分数据源暂不可用，建议恢复后复核今日流量与搜索表现。';
  }
  if (!data.traffic || !data.search) {
    return '部分汇总暂无数据，不能按零处理；请在数据更新后复核。';
  }
  if (data.conversions?.inquiries > 0) {
    return `记录到 ${data.conversions.inquiries} 次表单成功回执，请核对邮件送达及有效询盘。`;
  }
  if (data.search?.impressions > 0 && data.search.clicks === 0) {
    return '搜索统计日已有曝光但尚未产生点击，建议继续观察排名与 CTR。';
  }
  if ((data.traffic?.views || 0) < 20) {
    return '当前网站流量仍处于早期阶段，建议结合 7 天和 28 天趋势观察变化。';
  }
  return '今日网站流量运行平稳，建议继续观察 7 天和 28 天趋势。';
}

function renderCore(data) {
  const lines = [];
  if (data.trafficNote) lines.push('- ' + data.trafficNote);
  if (data.traffic) {
    lines.push(`- 流量：用户 ${data.traffic.users} | 会话 ${data.traffic.sessions} | 浏览 ${data.traffic.views} | 事件 ${data.traffic.events}`);
  }
  if (data.sources.ga4 && !data.traffic) lines.push('- 流量总量：暂无可用汇总，不能按零处理');
  if (data.sources.gsc) lines.push(`- 搜索数据日期：${data.searchDate}（与流量日分开；GSC 通常延迟）`);
  if (data.sources.gsc && !data.search) lines.push('- 搜索总量：暂无可用汇总，不能按零处理');
  if (data.search) {
    lines.push(`- 搜索：点击 ${data.search.clicks} | 曝光 ${data.search.impressions} | CTR ${data.search.impressions > 0 ? percent(data.search.ctr) : "—"} | 平均排名 ${data.search.impressions > 0 ? position(data.search.position) : "—"}`);
  }
  return lines.length > 0 ? `## 核心指标\n${lines.join('\n')}` : '';
}

function renderSearchTerms(data) {
  if (!data.sources.gsc) return '## 热门搜索词\n- GSC 数据暂不可用';
  if (data.searchTerms.length === 0) return '## 热门搜索词\n- 暂无数据';
  const lines = data.searchTerms.map(
    (row, index) => `${index + 1}. ${row.term} | 曝光 ${row.impressions} | 点击 ${row.clicks} | 排名 ${position(row.position)}`,
  );
  return `## 热门搜索词\n${lines.join('\n')}`;
}

function renderPages(value) {
  if (value.length === 0) return '';
  const lines = value.map((row, index) => {
    const metrics = [];
    if (row.views > 0) metrics.push(`浏览 ${row.views}`);
    if (row.users > 0) metrics.push(`用户 ${row.users}`);
    if (row.impressions > 0) metrics.push(`GSC 曝光 ${row.impressions}`);
    if (row.clicks > 0) metrics.push(`点击 ${row.clicks}`);
    return `${index + 1}. ${row.page} | ${metrics.join(' | ')}`;
  });
  return `## 热门页面\n${lines.join('\n')}`;
}

function renderCountries(value) {
  if (value.length === 0) return '';
  const lines = value.map((row, index) => {
    const views = row.views > 0 ? ` | 浏览 ${row.views}` : '';
    return `${index + 1}. ${row.country} | 用户 ${row.users}${views}`;
  });
  return `## 国家/地区\n${lines.join('\n')}`;
}

function renderDevices(value) {
  if (value.length === 0) return '';
  if (value.length === 1) return `## 设备\n- ${value[0].name}：${value[0].users} 用户`;
  const lines = value.map(
    (row, index) => `${index + 1}. ${row.name} | 用户 ${row.users} | ${Math.round(row.percentage * 100)}%`,
  );
  return `## 设备\n${lines.join('\n')}`;
}

function renderFrench(value) {
  if (!value) return '';
  const lines = [];
  if (value.todayUsers > 0 || value.todaySessions > 0) {
    lines.push(`- 今日：${value.todayUsers} 用户 | ${value.todaySessions} 会话 | 参与率 ${percent(value.todayEngagementRate, 0)}`);
  }
  lines.push(value.organicSessionsToday > 0
    ? `- 法语自然搜索：${value.organicSessionsToday} 会话`
    : '- 法语自然搜索：暂无');

  if (value.inquiryStarts > 0 || value.inquiryAttempts > 0) {
    const success = value.inquirySuccessKnown && value.inquiryAttempts > 0
      ? ` | 成功 ${value.inquirySuccesses}`
      : '';
    lines.push(`- 询盘漏斗（今日）：开始 ${value.inquiryStarts} | 提交 ${value.inquiryAttempts}${success}`);
  } else if (value.inquiryStarts30 > 0 || value.inquiryAttempts30 > 0) {
    const success = value.inquirySuccessKnown30 && value.inquiryAttempts30 > 0
      ? ` | 成功 ${value.inquirySuccesses30}`
      : '';
    lines.push(`- 询盘漏斗（近30天）：开始 ${value.inquiryStarts30} | 提交 ${value.inquiryAttempts30}${success}`);
  }

  const frenchConversions = value.inquirySuccesses + value.whatsapp + value.email + value.pdf;
  lines.push(frenchConversions > 0
    ? `- 转化：成功回执 ${value.inquirySuccessKnown ? value.inquirySuccesses : "未知"} | WhatsApp ${value.whatsapp} | 邮件 ${value.email} | PDF ${value.pdf}`
    : value.inquirySuccessKnown ? '- 转化：暂无记录' : '- 转化：提交结果未知；联系点击暂无记录');

  if (value.languageSwitchesToday > 0) {
    lines.push(`- 语言切换：${value.languageSwitchesToday} 次`);
  } else if (value.languageSwitches30 > 0) {
    lines.push(`- 近30天语言切换：${value.languageSwitches30} 次`);
  }
  if (value.users30 > 0 || value.users90 > 0) {
    lines.push(`- 法语用户：近30天 ${value.users30} | 近90天 ${value.users90}`);
  }
  return `## 法语市场\n${lines.join('\n')}`;
}

function renderConversions(data) {
  const value = data.conversions;
  if (!value) return '';
  const lines = [];
  if (value.scope !== 'all') lines.push('- 历史数据仅含法语表单及联系点击，英语未知；PDF 为全站');
  if (value.ctaToday != null || value.cta30 != null) {
    lines.push(`- 询价入口点击（非提交） 今日 ${value.ctaToday ?? '未知'} | 近30天 ${value.cta30 ?? '未知'}`);
  }
  if (value.actionsLimited) lines.push('- 联系和询价入口的点击数据受限，请核对原始报告');
  if (value.verificationIssues > 0) {
    const split = value.verificationByForm;
    const parts = [['en', '英文页'], ['fr', '法语页'], ['unknown', '页面不明']]
      .map(([key, title]) => [title, split?.counts?.[key]])
      .filter(([, n]) => Number.isSafeInteger(n) && n > 0);
    const matches = split?.status === 'available' && split.quality?.countsReliable === true
      && parts.reduce((total, [, n]) => total + n, 0) === value.verificationIssues;
    const detail = matches ? parts.map(([title, n]) => `${title} ${n}`).join('、') : '发生页面待核实';
    lines.push(`- 全站填写期间验证等待或异常 ${value.verificationIssues} 次（${detail}），不计为提交`);
  }
  if (value.starts > 0 || value.attempts > 0) lines.push(`- 全站表单：开始 ${value.starts} | 提交回执 ${value.attempts} | 错误 ${value.errors ?? '未知'}`);
  if (!value.starts && !value.attempts && (value.recent30?.attempts > 0 || value.recent90?.attempts > 0)) {
    lines.push(`- 全站提交回执：近30天 ${value.recent30.attempts} | 近90天 ${value.recent90.attempts}`);
    lines.push(`- 近期成功回执：近30天 ${value.recent30.successKnown ? value.recent30.successes : '未知'} | 近90天 ${value.recent90.successKnown ? value.recent90.successes : '未知'}`);
  }
  if (value.inquiries === null) lines.push('- 表单成功回执：未知（结果维度不可用或缺失，或数据受限）');
  if (value.dimensionStatus?.missing?.length) {
    lines.push(`- 待配置的事件维度：${value.dimensionStatus.missing.map((name) => name.replace('customEvent:', '')).join('、')}`);
  } else if (value.dimensionStatus && !['available', 'query_validated'].includes(value.dimensionStatus.lookupStatus)) {
    lines.push('- 维度配置核查暂不可用；不能据此认定维度未注册');
  }
  if (value.countsReliable === false) lines.push('- 当日返回计数受阈值、抽样或截断等限制；不计算完整转化率');
  for (const [label, summary] of [['近30天', value.recent30], ['近90天', value.recent90]]) {
    if (summary?.countsReliable === false) lines.push(`- ${label}询盘数据受阈值、抽样或截断等限制；分类总数待核实`);
  }
  for (const [label, count] of [['询盘', value.inquiries], ['WhatsApp', value.whatsapp], ['邮件点击', value.email], ['PDF 下载', value.downloads]]) {
    if (count > 0) lines.push(`- ${label}：${count}${label === '询盘' ? '（表单成功回执，待核对送达及质量）' : ''}`);
  }
  if (value.unclassifiedContacts > 0) lines.push(`- 历史联系点击未分类：${value.unclassifiedContacts}（不计入 WhatsApp / 邮件）`);
  if (lines.length === 0) lines.push(data.trafficNote ? '- 当前返回数据中暂未看到询盘或下载' : '- 今日暂无询盘或下载转化');
  return `## 转化\n${lines.join('\n')}`;
}

function renderDownloads(value) {
  if (value.length === 0) return '';
  const lines = value.map((row, index) => `${index + 1}. ${row.name} | ${row.count} 次`);
  return `## PDF 下载\n${lines.join('\n')}`;
}

function rows(value) {
  return Array.isArray(value) ? value : [];
}

function number(value) {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function sum(value, column) {
  return value.reduce((total, row) => total + number(row[column]), 0);
}

function cleanText(value) {
  return String(value ?? '')
    .replaceAll('|', '／')
    .replaceAll('\n', ' ')
    .trim();
}

function percent(value, digits = 2) {
  return `${(number(value) * 100).toFixed(digits)}%`;
}

function position(value) {
  return number(value).toFixed(1);
}

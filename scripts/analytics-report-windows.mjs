export function addIsoDays(value, days) {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function makeWindow(endDate, days) {
  return {
    startDate: addIsoDays(endDate, -(days - 1)),
    endDate,
    days,
  };
}

// The schedule and the GA4 property can cross midnight hours apart. Closed
// refers to the calendar only. Recent closed days can still change in GA4.
export function gaCalendarAtRequest(endDate, timeZone, requestedAt) {
  const unknown = { propertyDateAtRequest: null, calendarClosed: null };
  if (!timeZone || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) return unknown;
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    });
    const parts = Object.fromEntries(formatter.formatToParts(requestedAt).map(p => [p.type, p.value]));
    const propertyDateAtRequest = [parts.year, parts.month, parts.day].join('-');
    return { propertyDateAtRequest, calendarClosed: endDate < propertyDateAtRequest };
  } catch {
    return unknown;
  }
}

export function resolveReportDates({
  now = new Date(), timeZone = 'Asia/Shanghai', reportDate: explicitDate,
  eventName = '', schedule = '', includeWeekly = 'false',
} = {}) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
  // Sunday itself is not complete until midnight in the report timezone.
  const day = new Date(`${today}T00:00:00Z`).getUTCDay();
  const sunday = addIsoDays(today, -(day || 7));
  const scheduled = eventName === 'schedule';
  const quiet = scheduled && schedule === '17 15 * * 1';
  const reportDate = explicitDate || (quiet ? sunday : addIsoDays(today, -1));
  return {
    reportDate,
    weeklyDate: scheduled ? sunday : includeWeekly === 'true' ? reportDate : null,
  };
}


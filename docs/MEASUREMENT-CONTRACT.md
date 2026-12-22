# Acquisition measurement contract — 2026-12-13

## Event meanings

| Action | English | French | Interpretation |
| --- | --- | --- | --- |
| First interaction with form | contact_form_start | fr_quote_start | Once per draft, reset after endpoint acceptance |
| Submission response | contact_form_submit | fr_quote_submit | Read `result`; only success is endpoint acceptance |
| Email link | email_click | fr_email_click | Opens mail client, does not prove sending |
| WhatsApp link | whatsapp_click | fr_whatsapp_click | Opens a conversation, does not prove sending |
| Download | GA enhanced file_download | GA enhanced file_download | Daily download total; do not add custom PDF events to it |
| Buyer entry | inquiry_cta_click | inquiry_cta_click | All-site daily and rolling 30-day click counts, separate from submits |
| Verification delay or failure | inquiry_verification_issue | inquiry_verification_issue | First issue during active form entry until a new token or draft. Excludes idle visits and does not count as a submission |

The page accepts product, category, buyer and source parameters from the approved catalog, project routes and specification PDFs. Only allowlisted values enter the form analytics. A manual role selection overrides the entry role. Editing the English product name clears the model and category attribution. Unknown selections use `not_selected`. Free text stays out of event parameters. GA configuration strips inquiry prefill from page and same-origin referrer URLs.

The button is enabled after verification. Repeated missing-token attempts before a fresh token count once. A rejected or unavailable server verification keeps the existing `challenge_error` result with a separate `challenge_reason`. An active draft still waiting for verification after 20 seconds shows a retry option and direct contact links. A user may subsequently submit successfully. Compare this instrumentation with older periods cautiously.

`contact_click` remains a legacy unclassified count. New English handlers emit only the named method event, avoiding duplicates. Footer, catalog CTA, sidebar and contact-section links are covered. French legacy event names are preserved.

Report GA4 queries still use bounded concurrency and retries. The same all-site event responses provide the French subset, so this change adds no normal GA4 requests. Historical 30/90-day events cannot recover clicks that were never instrumented.

## GA4 configuration dependency

The four core event dimensions are `result`, `product_category`, `product_id` and `buyer_type`. The collector requests optional `source_page` and `challenge_reason` only when GA4 metadata confirms the definitions. Check registration before interpreting those breakdowns. Registering a custom dimension does not backfill historical data. API read access does not confer configuration access.

After deployment, inspect one internal test in GA4 DebugView (exclude internal traffic) and verify result attribution in a subsequent processed report. Do not use production customer forms to send test emails without authorization. No names, email addresses, company names, messages, phone numbers or free-text inquiry content are event parameters in this change.

## Reporting periods and quality

GA4 uses the property timezone for the requested calendar date. Report selection defaults to yesterday in Asia/Shanghai. GSC uses its own Pacific calendar and now queries report date minus three days, explicitly printed separately. Empty GSC property totals remain unavailable, never summed from limited top-page/query rows. Zero-impression rows have no meaningful CTR or position.

A form success means the endpoint accepted the inquiry. Email delivery, spam/quality, sales qualification and project country require private operational records. Do not infer these from a click, IP country, or GA4 success. Do not publish customer-level records in GitHub weekly issues.

## Calendar and coverage checks

Both languages emit `inquiry_verification_issue`. The language of a nearby start or submit event cannot identify where an interruption occurred. When an inquiry report has a reliable positive issue count, the collector runs one separate event-only breakdown for the same dates using `hostName` and `pagePath`. The site inquiry report and weekly `gaInquiries.data` may contain `verificationByForm`. Only the production paths `/` and `/fr/` map to English and French respectively. Other hosts, paths and missing values are grouped as unknown. The breakdown saves aggregate counts without hostnames, URLs or query strings.

Read the split only when its status is `available`. Missing, limited, unavailable or unmatched breakdowns leave the source total intact and language unknown. The French event subset contains only its dedicated events. Never add a page breakdown back into the site total or infer that separate events describe one person.

For GA4, compare the requested end date with the property date at the start of each request. The daily overview records this in `overviewQuality`. The weekly and controlled reports include it in `quality`. A false `calendarClosed` means the requested period was still open. A null value means the time zone could not be verified. A closed calendar can still receive late events. Check sampling, thresholding, truncation, missing totals and event coverage independently.

For each of the two weekly windows, `gaInquiries` and `gaActions` retain the same controlled dimensions as the daily reports. Check dimension availability before interpreting results. Use `gscOverview` for the property total, `gscCountries` for countries, and `gscPages` for registered canonical pages. Page counts can overlap. The page breakdown omits unregistered URLs and query variants and records how many rows it excluded. Search queries omit anonymized terms. Missing rows remain unknown.

The default URL Inspection set comes from the same page registry checked against the sitemap at build time. A manual subset still overrides the default. Verify the expected URL count, indexing verdicts and declared and Google-selected canonicals in each actual run.

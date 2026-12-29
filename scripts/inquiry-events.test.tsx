import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { QuoteLink } from '../components/catalog/QuoteLink';
import { JSDOM } from 'jsdom';
import FrenchInquiryForm from '../components/FrenchInquiryForm';
import ContactSection from '../components/ContactSection';
import { inquiryContext, inquiryName, observeInquirySelection, workerProductId } from '../lib/inquiryContext';

// Run the actual validation module under tsx without compiling the separate
// Worker package using Next's browser TypeScript target.
const workerValidationFile = '../workers/inquiry/src/validation.ts';

// The DOM never loads remote resources. fetch, Turnstile and gtag stay local.
test('real form event handlers classify results without sending customer data', async () => {
  const { validateInquiry } = await import(workerValidationFile);
  process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT = 'https://worker.example/v1/inquiries';
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = 'test-site-key';
  for (const language of ['fr', 'en'] as const) {
    for (const scenario of ['native_invalid', 'challenge_missing', 'success', 'honeypot', 'challenge_failed', 'rate_limited', 'invalid_payload', 'delivery_failed', 'network_error'] as const) {
      const dom = new JSDOM('<div id="root"></div>', {
        url: `https://calinmeters.com/${language === 'fr' ? 'fr/' : ''}?product=water-multi-jet-brass&productName=PRIVATE_PREFILL&buyer=water_utility&category=gas&source=/specs/water-meter/Multi-Jet-Brass.pdf%3Fprivate%3Dvalue#inquiry`,
      });
      const { window } = dom;
      Object.assign(globalThis, { window, document: window.document, FormData: window.FormData, IS_REACT_ACT_ENVIRONMENT: true });
      const events: Array<{ name: string; params: Record<string, unknown> }> = [];
      window.gtag = (_command: unknown, name: unknown, params: unknown) => events.push({ name: String(name), params: params as Record<string, unknown> });
      let networkCalls = 0;
      const sent: unknown[] = [];
      globalThis.fetch = async (_url, init) => {
        networkCalls += 1;
        sent.push(JSON.parse(String(init?.body)));
        if (scenario === 'network_error') throw new TypeError('synthetic offline');
        const outcome = {
          challenge_failed: [400, 'turnstile_failed'], rate_limited: [429, 'rate_limited'],
          invalid_payload: [400, 'invalid_payload'], delivery_failed: [503, 'delivery_failed'],
        }[scenario as string];
        return new Response(JSON.stringify(outcome ? { ok: false, code: outcome[1] } : { ok: true }), { status: outcome ? Number(outcome[0]) : 200 });
      };
      let renderCalls = 0;
      window.turnstile = {
        render: (_target, options) => {
          renderCalls += 1;
          if (scenario !== 'challenge_missing') options.callback('synthetic-token');
          return 'synthetic-widget';
        },
        reset: () => {},
      };
      const root = createRoot(window.document.getElementById('root')!);
      try {
        await act(async () => { root.render(language === 'fr' ? <FrenchInquiryForm /> : <ContactSection />); });
        await act(async () => {
          window.document.querySelectorAll('script').forEach(script => script.dispatchEvent(new window.Event('load')));
        });
        assert.equal(renderCalls, 1, `${language}/${scenario}: challenge initializes, including cached-script remounts`);
        const form = window.document.querySelector('form')!;
        assert.ok(form.closest('#inquiry.scroll-mt-24'));
        if (language === 'fr') {
          assert.deepEqual(Array.from(form.querySelectorAll('[required]'), field => field.id), ['contactName', 'email', 'message']);
          const extra = form.querySelector('details')!;
          assert.equal(extra.open, false);
          assert.equal(extra.querySelector('[required]'), null);
          assert.equal(extra.querySelector<HTMLSelectElement>('#productCategory')?.value, 'water');
          assert.equal(form.querySelector('#website')?.getAttribute('tabindex'), '-1');
        }
        assert.equal(form.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled, scenario === 'challenge_missing');
        const startName = language === 'fr' ? 'fr_quote_start' : 'contact_form_start';
        const submitName = language === 'fr' ? 'fr_quote_submit' : 'contact_form_submit';
        if (scenario !== 'native_invalid') {
          await act(async () => {
            form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required],textarea[required]').forEach(input => {
              input.value = input.type === 'email' ? 'private-test@example.com' : 'PRIVATE_TEST_VALUE';
              input.dispatchEvent(new window.Event('input', { bubbles: true }));
            });
            if (language === 'fr' && scenario === 'success') {
              const extra = form.querySelector('details')!;
              extra.open = true;
              extra.querySelector<HTMLInputElement>('#company')!.value = 'PRIVATE_TEST_VALUE';
              extra.querySelectorAll<HTMLSelectElement>('select').forEach(select => {
                select.value = select.id === 'productCategory' ? 'water' : select.options[1].value;
                select.dispatchEvent(new window.Event('change', { bubbles: true }));
              });
            }
          });
        }
        if (scenario === 'honeypot') form.querySelector<HTMLInputElement>('input[name="website"]')!.value = 'synthetic-spam';
        await act(async () => { form.requestSubmit(); });
        if (scenario === 'challenge_missing' || scenario === 'challenge_failed') {
          await act(async () => { form.requestSubmit(); });
          assert.ok(form.querySelector('a[href^="mailto:"]'));
          assert.ok(form.querySelector('a[href^="https://wa.me/"]'));
        }
        assert.equal(events.filter(e => e.name === startName).length, 1, `${language}/${scenario}: one start`);
        const submits = events.filter(e => e.name === submitName);
        if (scenario === 'honeypot') {
          assert.equal(submits.length, 0, `${language}: honeypot false success excluded`);
          assert.ok(window.document.querySelector('[role="status"]'), 'visitor-facing success is retained');
        } else {
          const expected = { native_invalid: 'validation_error', challenge_missing: 'challenge_error', success: 'success', challenge_failed: 'challenge_error', rate_limited: 'rate_limited', invalid_payload: 'validation_error', delivery_failed: 'server_error', network_error: 'server_error' }[scenario];
          assert.deepEqual(submits.map(e => e.params.result), [expected], `${language}/${scenario}`);
          assert.equal(submits[0].params.source_page, '/specs/water-meter/Multi-Jet-Brass.pdf');
          assert.equal(submits[0].params.product_category, 'water');
          assert.equal(submits[0].params.product_id, 'water-multi-jet-brass');
          if (language === 'en') assert.equal(submits[0].params.buyer_type, 'water_utility');
          if (scenario === 'challenge_missing') assert.equal(submits[0].params.challenge_reason, 'missing_token');
          if (scenario === 'challenge_failed') assert.equal(submits[0].params.challenge_reason, 'siteverify_failed');
          if (language === 'fr') {
            assert.equal(submits[0].params.product_id, 'water-multi-jet-brass');
            assert.equal(submits[0].params.buyer_type, scenario === 'success' ? 'distributor' : 'water_utility');
          }
        }
        assert.equal(networkCalls, ['native_invalid', 'challenge_missing'].includes(scenario) ? 0 : 1);
        if (sent.length) assert.equal(validateInquiry(sent[0]).ok, true, 'actual Worker validation accepts the form payload');
        if (sent.length && language === 'fr') {
          const body = sent[0] as Record<string, string>;
          assert.equal(body.message, 'PRIVATE_TEST_VALUE');
          assert.equal(body.productId, 'water-multi-jet-brass');
          assert.equal(body.technicalRequirements, '');
          assert.equal(body.company, scenario === 'success' ? 'PRIVATE_TEST_VALUE' : '');
        }
        assert.doesNotMatch(JSON.stringify(events), /PRIVATE_TEST_VALUE|PRIVATE_PREFILL|private-test@|synthetic-token|synthetic-spam|private=value/);
        if (scenario === 'native_invalid') {
          await new Promise(resolve => setTimeout(resolve, 1));
          await act(async () => { form.requestSubmit(); });
          assert.equal(events.filter(e => e.name === submitName).length, 2, 'a second invalid attempt is counted once');
          assert.equal(events.filter(e => e.name === startName).length, 1, 'start remains once per mount');
        }
      } finally {
        await act(async () => { root.unmount(); });
        dom.window.close();
      }
    }
  }
});

test('query parameters are allowlisted and accessories stay outside the Worker product enum', async () => {
  const { validateInquiry } = await import(workerValidationFile);
  const dom = new JSDOM('', { url: 'https://calinmeters.com/' });
  Object.assign(globalThis, { window: dom.window });
  try {
    for (const id of ['gateway', 'dcu', 'ciu']) {
      dom.window.history.replaceState({}, '', '/?buyer=water_integrator&category=water&product=' + id + '&source=/specs/gateway/CAL-025.pdf');
      const context = inquiryContext('en');
      assert.equal(context.product_id, id);
      assert.equal(context.product_category, 'ami');
      assert.equal(context.buyer_type, 'water_integrator');
      assert.equal(context.source_page, '/specs/gateway/CAL-025.pdf');
      assert.equal(workerProductId(context.product_id), '');
      assert.equal(validateInquiry({
        productId: workerProductId(context.product_id), productName: id, sourcePage: context.source_page,
        language: 'en', turnstileToken: 'mock', contactName: 'Example', email: 'test@example.org', message: 'Sample',
      }).ok, true);
    }
    for (const source of ['https://external.example/', '/private-text/', 'https://private:abc@calinmeters.com/fr/']) {
      dom.window.history.replaceState({}, '', '/?product=__proto__&category=private&buyer=private&source=' + encodeURIComponent(source));
      assert.deepEqual(inquiryContext('en'), {
        source_page: '/', product_id: 'not_selected', product_category: 'not_selected', buyer_type: 'not_selected', interface_language: 'en',
      });
    }
  } finally {
    dom.window.close();
  }
});

test('quote links navigate without JavaScript and add local selection only after hydration', async () => {
  for (const locale of ['en', 'fr'] as const) {
    const home = locale === 'fr' ? '/fr/' : '/';
    const link = (
      <QuoteLink locale={locale} topic="Water & CIU" productId="water-ultrasonic"
        category="water" buyer="utility" context="product" label="CA568-R22" />
    );
    const dom = new JSDOM(`<div id="root">${renderToString(link)}</div>`, {
      url: 'https://calinmeters.com' + home,
    });
    const { window } = dom;
    Object.assign(globalThis, { window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
    const anchor = window.document.querySelector('a')!;
    const expected = anchor.dataset.inquiry;
    assert.equal(anchor.getAttribute('href'), home + '#inquiry');
    assert.ok(expected);
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => { root = hydrateRoot(window.document.getElementById('root')!, link); });
      assert.equal(anchor.pathname, home);
      assert.equal(anchor.search, '');
      assert.equal(anchor.hash, '#inquiry?' + expected);
      const selection = new URLSearchParams(anchor.hash.slice('#inquiry?'.length));
      assert.equal(selection.get('productName'), 'Water & CIU');
      assert.equal(selection.get('buyer'), 'utility');
      assert.equal(selection.get('product'), 'water-ultrasonic');
      assert.equal(selection.get('category'), 'water');
    } finally {
      await act(async () => root?.unmount());
      window.close();
    }
  }
});

test('inquiry fragments preserve the selection across anchors and release it on unmount', () => {
  const dom = new JSDOM('<div id="inquiry" tabindex="-1"></div>', {
    url: 'https://calinmeters.com/fr/?utm_source=sample#inquiry?product=ca168-gprs&productName=CA168-CS23&source=%2Ffr%2F',
  });
  const { window } = dom;
  Object.assign(globalThis, { window, document: window.document });
  try {
    const selected: string[] = [];
    const cleanup = observeInquirySelection(() => selected.push(inquiryName()));
    const navigate = (hash: string) => {
      window.history.replaceState({}, '', hash);
      window.dispatchEvent(new window.HashChangeEvent('hashchange'));
    };
    assert.deepEqual(selected, ['CA168-CS23']);
    assert.equal(window.document.activeElement?.id, 'inquiry');
    assert.equal(window.location.search, '?utm_source=sample');
    navigate('#contact');
    assert.equal(inquiryContext('fr').product_id, 'ca168-gprs');
    navigate('#inquiry?productName=Eau+%26+CIU&product=water-ultrasonic&category=gas&source=https://invalid.example/');
    assert.deepEqual(selected, ['CA168-CS23', 'Eau & CIU']);
    assert.equal(inquiryContext('fr').product_category, 'water');
    assert.equal(inquiryContext('fr').source_page, '/fr/');
    assert.doesNotMatch(JSON.stringify(inquiryContext('fr')), /Eau|invalid\.example/);
    cleanup();
    navigate('#inquiry');
    assert.equal(inquiryName(), '');
    assert.equal(selected.length, 2);
  } finally {
    window.close();
  }
});

test('support and sales destinations update both forms without replacing the visitor message', async () => {
  process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT = 'https://worker.example/v1/inquiries';
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = 'test-site-key';
  for (const locale of ['en', 'fr'] as const) {
    const home = locale === 'fr' ? '/fr/' : '/';
    const dom = new JSDOM('<div id="root"></div>', { url: 'https://calinmeters.com' + home });
    const { window } = dom;
    Object.assign(globalThis, { window, document: window.document, FormData: window.FormData, IS_REACT_ACT_ENVIRONMENT: true });
    const root = createRoot(window.document.getElementById('root')!);
    try {
      await act(async () => { root.render(locale === 'fr' ? <FrenchInquiryForm /> : <ContactSection />); });
      const area = window.document.querySelector<HTMLTextAreaElement>('#message')!;
      area.value = 'PRIVATE_DRAFT';
      const form = window.document.getElementById('inquiry')!;
      for (const role of ['support', 'utility']) {
        await act(async () => {
          window.history.pushState({}, '', '#inquiry?productName=CIU&category=water&buyer=' + role + '&source=' + home);
          window.dispatchEvent(new window.HashChangeEvent('hashchange'));
        });
        assert.equal(inquiryContext(locale).buyer_type, role);
        assert.equal(/support|assistance/.test(form.querySelector('button[type="submit"]')!.textContent!), role === 'support');
        assert.equal(form.querySelector('textarea')!.value, 'PRIVATE_DRAFT');
        assert.equal(form.querySelectorAll('[required]').length, 3);
      }
    } finally {
      await act(async () => { root.unmount(); });
      dom.window.close();
    }
  }
});

test('expired and failed widgets preserve the draft until a new token is available', async () => {
  process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT = 'https://worker.example/v1/inquiries';
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = 'test-site-key';
  const dom = new JSDOM('<div id="root"></div>', { url: 'https://calinmeters.com/?buyer=integrator&category=water#inquiry' });
  const { window } = dom;
  Object.assign(globalThis, { window, document: window.document, FormData: window.FormData, IS_REACT_ACT_ENVIRONMENT: true });
  let controls!: Parameters<NonNullable<Window['turnstile']>['render']>[1];
  const issues: string[] = [];
  window.gtag = (_command, event, params) => {
    if (event === 'inquiry_verification_issue') issues.push((params as { challenge_reason: string }).challenge_reason);
  };
  window.turnstile = {
    render: (_target, options) => {
      controls = options;
      options.callback('test-token');
      return 'test-widget';
    },
    reset: () => controls.callback('new-token'),
  };
  const root = createRoot(window.document.getElementById('root')!);
  try {
    for (const locale of ['en', 'fr']) {
      await act(async () => { root.render(locale === 'en' ? <ContactSection /> : <FrenchInquiryForm />); });
      const form = window.document.querySelector('form')!;
      const submit = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
      const draft = form.querySelector('textarea')!;
      draft.value = 'local-only';
      if (locale === 'fr') {
        assert.equal(form.querySelector<HTMLSelectElement>('#buyerType')!.value, 'integrator');
        assert.equal(form.querySelector<HTMLSelectElement>('#productCategory')!.value, 'water');
      }
      await act(async () => { form.querySelector('select')!.dispatchEvent(new window.FocusEvent('focusin', { bubbles: true })); });
      for (const callback of ['expired-callback', 'error-callback'] as const) {
        assert.equal(submit.disabled, false);
        await act(async () => { controls[callback](); controls[callback](); });
        assert.equal(submit.disabled, true);
        await act(async () => { form.querySelector<HTMLButtonElement>('button[type=button]')!.click(); });
        assert.equal(submit.disabled, false);
        assert.equal(draft.value, 'local-only');
      }
      assert.deepEqual(issues.splice(0), ['expired', 'widget_error']);
    }
  } finally {
    await act(async () => { root.unmount(); });
    window.close();
  }
});

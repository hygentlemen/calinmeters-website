import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import ContactSection from '../components/ContactSection';
import FrenchInquiryForm from '../components/FrenchInquiryForm';
import { TURNSTILE_SCRIPT_URL } from '../components/useTurnstileReady';

test('navigation during a pending shared script initializes only the current form when it loads', async () => {
  process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT = 'https://worker.example/v1/inquiries';
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = 'test-site-key';
  const dom = new JSDOM('<div id="root"></div>', { url: 'https://calinmeters.com/' });
  const { window } = dom;
  Object.assign(globalThis, { window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
  const root = createRoot(window.document.getElementById('root')!);
  const rendered: Array<{ target: HTMLElement; action: string }> = [];
  try {
    await act(async () => { root.render(<ContactSection key="first" />); });
    await act(async () => { root.render(<FrenchInquiryForm key="second" />); });
    await act(async () => { root.render(<ContactSection key="third" />); });
    const scripts = window.document.querySelectorAll('script[src*="turnstile"]');
    assert.equal(scripts.length, 1, 'navigation reuses the one pending request');
    window.turnstile = {
      render: (target, options) => {
        rendered.push({ target, action: options.action });
        options.callback('local-test-token');
        return String(rendered.length);
      },
      reset: () => {},
    };
    await act(async () => { scripts[0].dispatchEvent(new window.Event('load')); });
    assert.equal(rendered.length, 1);
    assert.equal(rendered[0].action, 'en_inquiry');
    assert.equal(rendered[0].target.isConnected, true, 'do not initialize an unmounted form');
    await act(async () => { root.render(<FrenchInquiryForm key="fourth" />); });
    assert.equal(rendered.length, 2, 'cached ready script initializes French on remount');
    assert.equal(rendered[1].action, 'fr_inquiry');
    assert.equal(rendered[1].target.isConnected, true);
    await act(async () => { root.render(<ContactSection key="fifth" />); });
    assert.equal(rendered.length, 3, 'cached ready script initializes English on return');
    assert.equal(rendered[2].action, 'en_inquiry');
  } finally {
    await act(async () => { root.unmount(); });
    dom.window.close();
  }
});

test('a failed shared script can be retried once per error without losing the draft or reusing a token', async () => {
  process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT = 'https://worker.example/v1/inquiries';
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = 'test-site-key';
  const dom = new JSDOM('<div id="root"></div>', { url: 'https://calinmeters.com/fr/' });
  const { window } = dom;
  const { document } = window;
  Object.assign(globalThis, { window, document, IS_REACT_ACT_ENVIRONMENT: true });
  const root = createRoot(document.getElementById('root')!);
  const script = () => {
    const scripts = document.querySelectorAll<HTMLScriptElement>('script[src*="turnstile"]');
    assert.equal(scripts.length, 1);
    assert.equal(scripts[0].src, TURNSTILE_SCRIPT_URL);
    return scripts[0];
  };
  const retry = () => Array.from(document.querySelectorAll<HTMLButtonElement>('form button[type="button"]'))
    .find((b) => /Retry verification|Refaire la vérification/.test(b.textContent || ''));
  const submit = () => document.querySelector<HTMLButtonElement>('form button[type="submit"]')!;
  try {
    await act(async () => { root.render(<FrenchInquiryForm />); });
    // Next caches script URLs across mounts, including the previous test's DOM.
    if (!document.querySelector('script[src*="turnstile"]')) {
      const original = document.createElement('script');
      original.src = TURNSTILE_SCRIPT_URL;
      document.head.appendChild(original);
      await act(async () => { root.render(<FrenchInquiryForm key="cached" />); });
    }
    assert.equal(retry(), undefined, 'a pending script must not be duplicated');
    const first = script();
    first.nonce = 'local-only';
    await act(async () => { first.dispatchEvent(new window.Event('error')); });
    assert.ok(retry());
    await act(async () => { root.render(<ContactSection />); });
    const button = retry();
    assert.ok(button, 'a cached failure is recoverable in the other language');
    const draft = document.querySelector<HTMLTextAreaElement>('#message')!;
    draft.value = 'local draft';
    await act(async () => { button.click(); button.click(); });
    const second = script();
    assert.notEqual(first, second);
    assert.equal(second.nonce, 'local-only');
    assert.ok(document.querySelector('form a[href^="mailto:"]'));
    assert.equal(retry(), undefined);
    assert.ok(submit().disabled);
    await act(async () => { second.dispatchEvent(new window.Event('error')); });
    await act(async () => { retry()!.click(); });
    const third = script();
    assert.notEqual(second, third);
    const callbacks: Array<(token: string) => void> = [];
    window.turnstile = {
      render: (_, options) => { callbacks.push(options.callback); return String(callbacks.length); },
      reset: () => {},
    };
    await act(async () => { third.dispatchEvent(new window.Event('load')); });
    assert.equal(callbacks.length, 1);
    assert.ok(submit().disabled, 'a successful script load alone cannot enable sending');
    assert.equal(document.querySelector<HTMLTextAreaElement>('#message')!.value, 'local draft');
    await act(async () => { callbacks[0]('local-test-token'); });
    assert.equal(submit().disabled, false);
    await act(async () => { root.render(<FrenchInquiryForm />); });
    assert.equal(callbacks.length, 2);
    await act(async () => { callbacks[0]('stale'); });
    assert.ok(submit().disabled, 'callbacks from the previous language cannot verify the new form');
    assert.equal(script(), third);
  } finally {
    await act(async () => { root.unmount(); });
    dom.window.close();
  }
});

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/components/GoogleAnalytics';
import { inquiryContext } from '@/lib/inquiryContext';

export const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const SCRIPT_SELECTOR = `script[src="${TURNSTILE_SCRIPT_URL}"]`;

type WidgetOptions = {
  sitekey: string;
  action: 'fr_inquiry' | 'en_inquiry';
  language: 'fr' | 'en';
  size: 'compact' | 'normal';
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (target: HTMLElement, options: WidgetOptions) => string;
      reset: (widgetId?: string) => void;
      remove?: (widgetId: string) => void;
    };
  }
}

export type ChallengeReason = 'loading' | 'missing_token' | 'expired' | 'widget_error' | 'script_error' | 'waiting'
  | 'siteverify_failed' | 'siteverify_unavailable';

export function useTurnstileReady({ siteKey, action, language }: {
  siteKey?: string;
  action: WidgetOptions['action'];
  language: WidgetOptions['language'];
}) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string>();
  const blockedAttempt = useRef(false);
  const [scriptStatus, setScriptStatus] = useState<'loading' | 'failed' | 'retrying' | 'ready'>('loading');
  const scriptReady = scriptStatus === 'ready';
  const [reason, setReason] = useState<ChallengeReason>('loading');
  const [token, setToken] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [interacting, setInteracting] = useState(false);
  const issueReported = useRef(false);
  const markReady = useCallback(() => {
    if (window.turnstile) setScriptStatus('ready');
  }, []);
  const markFailed = useCallback(() => {
    if (window.turnstile) return;
    const script = document.querySelector<HTMLScriptElement>(SCRIPT_SELECTOR);
    if (script) {
      script.dataset.loadFailed = 'true';
      setScriptStatus('failed');
    }
    setReason('script_error');
  }, []);

  useEffect(() => {
    if (!siteKey || scriptStatus === 'ready' || scriptStatus === 'failed') return;
    if (window.turnstile) {
      markReady();
      return;
    }
    // Next can reuse a pending request after navigation.
    const script = document.querySelector<HTMLScriptElement>(SCRIPT_SELECTOR);
    if (script?.dataset.loadFailed) {
      markFailed();
      return;
    }
    script?.addEventListener('load', markReady);
    script?.addEventListener('error', markFailed);
    // A slow script may still finish. Only a browser error permits replacement.
    const timer = window.setTimeout(() => {
      if (!window.turnstile) setReason('script_error');
    }, 12000);
    return () => {
      window.clearTimeout(timer);
      script?.removeEventListener('load', markReady);
      script?.removeEventListener('error', markFailed);
    };
  }, [markReady, markFailed, siteKey, scriptStatus]);

  useEffect(() => {
    if (!siteKey || !scriptReady || !window.turnstile || !container.current) return;
    const api = window.turnstile;
    let active = true;
    const invalidate = (state: ChallengeReason) => {
      if (!active) return;
      setToken('');
      setReason(state);
    };
    const width = container.current.clientWidth;
    setReason('missing_token');
    try {
      widget.current = api.render(container.current, {
        sitekey: siteKey, action, language,
        size: width > 0 && width < 300 ? 'compact' : 'normal',
        callback: (value) => {
          if (!active) return;
          blockedAttempt.current = false;
          setToken(value);
          setReason('missing_token');
        },
        'expired-callback': () => invalidate('expired'),
        'error-callback': () => invalidate('widget_error'),
      });
    } catch {
      invalidate('widget_error');
    }
    return () => {
      active = false;
      if (widget.current !== undefined) api.remove?.(widget.current);
      widget.current = undefined;
    };
  }, [siteKey, action, language, scriptReady, retryCount]);

  useEffect(() => {
    if (!interacting || token || reason !== 'missing_token') return;
    const timer = window.setTimeout(() => setReason('waiting'), 20000);
    return () => window.clearTimeout(timer);
  }, [interacting, token, reason]);

  // The submit button stays disabled until verified. Surface failures during
  // actual form entry separately so they cannot inflate submission counts.
  useEffect(() => {
    if (token || !interacting) {
      issueReported.current = false;
      return;
    }
    if (issueReported.current || reason === 'loading' || reason === 'missing_token') return;
    issueReported.current = true;
    trackEvent('inquiry_verification_issue', {
      ...inquiryContext(language), challenge_reason: reason,
    });
  }, [interacting, token, reason, language]);

  function reset(verificationFailed = false) {
    if (!window.turnstile && reason === 'script_error') {
      // Next caches script URLs across mounts. Replace only a failed request,
      // once per user action, without refreshing the page or losing the form.
      const failed = document.querySelector<HTMLScriptElement>(SCRIPT_SELECTOR);
      if (!failed?.dataset.loadFailed) return;
      const retry = document.createElement('script');
      retry.src = TURNSTILE_SCRIPT_URL;
      retry.async = true;
      if (failed.nonce) retry.nonce = failed.nonce;
      // The request may finish before the effect runs, or between mounts.
      retry.addEventListener('error', () => { retry.dataset.loadFailed = 'true'; }, { once: true });
      failed.replaceWith(retry);
      setScriptStatus('retrying');
      setReason('loading');
      return;
    }
    blockedAttempt.current = verificationFailed;
    setToken('');
    setReason('missing_token');
    if (widget.current !== undefined && window.turnstile) {
      try {
        window.turnstile.reset(widget.current);
      } catch {
        setReason('widget_error');
      }
    } else if (window.turnstile) {
      markReady();
      setRetryCount((count) => count + 1);
    }
  }

  // A click before a fresh token arrives is one blocked attempt, even if
  // the visitor taps repeatedly. Do not suppress a later verified submission.
  function firstBlockedAttempt() {
    if (blockedAttempt.current) return false;
    blockedAttempt.current = true;
    return true;
  }

  return {
    container, token, reason, markReady, markFailed, reset, firstBlockedAttempt, setInteracting,
    canRetry: scriptReady || scriptStatus === 'failed',
    retryPending: scriptStatus === 'retrying',
  };
}

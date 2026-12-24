"use client";

import Script from "next/script";
import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { TURNSTILE_ACTION, TURNSTILE_SCRIPT_URL } from "@/features/booking/lib/turnstile-widget";

/** The part of Cloudflare's `window.turnstile` we use. */
type TurnstileApi = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      appearance: "interaction-only";
      language: string;
      size: "flexible";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ): string | null | undefined;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export type TurnstileHandle = {
  /** The token once the robot check passes. Rejects if it fails or takes too long. */
  token(): Promise<string>;
  /** Asks for a new token (each token works once). */
  reset(): void;
};

type Props = {
  siteKey: string;
  ref: Ref<TurnstileHandle>;
  /** The script didn't load (blocked or offline): the form can't be sent. */
  onUnavailable: () => void;
  className?: string;
};

/** How long a submit waits for the check (it may ask the person to tap it). */
const WAIT_MS = 60_000;

/** Set once the script fails to load: it isn't retried until the page reloads. */
let scriptFailed = false;

type Waiter = { resolve: (token: string) => void; reject: (error: Error) => void };

/**
 * Cloudflare Turnstile, the robot check of the booking form. It runs on its own and only
 * shows up (with Cloudflare's look) when it needs the person to tap it. Its room is reserved
 * with `className`, so nothing jumps when it appears.
 */
export function Turnstile({ siteKey, ref, onUnavailable, className }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const current = useRef<string | null>(null);
  const failed = useRef(false);
  const waiters = useRef<Waiter[]>([]);

  const settle = useCallback((token: string | null) => {
    const pending = waiters.current;
    waiters.current = [];
    for (const waiter of pending) {
      if (token) waiter.resolve(token);
      else waiter.reject(new Error("turnstile_failed"));
    }
  }, []);

  const render = useCallback(() => {
    const api = window.turnstile;
    if (!api || !container.current || widget.current) return;
    widget.current =
      api.render(container.current, {
        sitekey: siteKey,
        action: TURNSTILE_ACTION,
        appearance: "interaction-only",
        language: "es",
        size: "flexible",
        callback: (token) => {
          current.current = token;
          failed.current = false;
          settle(token);
        },
        "expired-callback": () => {
          current.current = null;
        },
        "error-callback": () => {
          current.current = null;
          failed.current = true;
          settle(null);
        },
      }) ?? null;
  }, [siteKey, settle]);

  const unavailable = useCallback(() => {
    scriptFailed = true;
    failed.current = true;
    settle(null);
    onUnavailable();
  }, [onUnavailable, settle]);

  // If the script already failed on an earlier visit to this step, say so right away.
  useEffect(() => {
    if (scriptFailed) onUnavailable();
  }, [onUnavailable]);

  // Remove the widget when the form step closes.
  useEffect(
    () => () => {
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
      settle(null);
    },
    [settle],
  );

  useImperativeHandle(
    ref,
    () => ({
      token() {
        if (current.current) return Promise.resolve(current.current);
        if (failed.current || scriptFailed) {
          return Promise.reject(new Error("turnstile_unavailable"));
        }
        return new Promise<string>((resolve, reject) => {
          const timer = window.setTimeout(() => {
            waiters.current = waiters.current.filter((waiter) => waiter !== entry);
            reject(new Error("turnstile_timeout"));
          }, WAIT_MS);
          const entry: Waiter = {
            resolve: (token) => {
              window.clearTimeout(timer);
              resolve(token);
            },
            reject: (error) => {
              window.clearTimeout(timer);
              reject(error);
            },
          };
          waiters.current.push(entry);
        });
      },
      reset() {
        current.current = null;
        failed.current = false;
        if (widget.current) window.turnstile?.reset(widget.current);
      },
    }),
    [],
  );

  return (
    <>
      <Script
        src={TURNSTILE_SCRIPT_URL}
        strategy="afterInteractive"
        onReady={render}
        onError={unavailable}
      />
      <div ref={container} className={className} />
    </>
  );
}

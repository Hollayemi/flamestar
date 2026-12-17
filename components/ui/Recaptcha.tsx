"use client";

import { useEffect, useRef } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
const SCRIPT_ID = "recaptcha-script";

export const recaptchaEnabled = Boolean(SITE_KEY);

type Grecaptcha = {
  render: (
    el: HTMLElement,
    options: {
      sitekey: string;
      size: "normal" | "compact";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    }
  ) => number;
  reset: (id?: number) => void;
};

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
    __recaptchaReady?: () => void;
  }
}

let loader: Promise<Grecaptcha> | null = null;

function loadRecaptcha() {
  if (loader) return loader;
  loader = new Promise<Grecaptcha>((resolve, reject) => {
    window.__recaptchaReady = () => resolve(window.grecaptcha!);
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "https://www.google.com/recaptcha/api.js?onload=__recaptchaReady&render=explicit";
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      script.remove();
      loader = null;
      reject(new Error("Failed to load reCAPTCHA"));
    };
    document.head.appendChild(script);
  });
  return loader;
}

type RecaptchaProps = {
  onChange: (token: string | null) => void;
  /** Change this value to clear the checkbox (tokens are single-use). */
  resetKey: number;
  className?: string;
};

export function Recaptcha({ onChange, resetKey, className = "" }: RecaptchaProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<number | null>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!SITE_KEY || !wrapper) return;
    let cancelled = false;
    // reCAPTCHA needs a fresh, empty element for every render() call.
    const target = document.createElement("div");
    wrapper.appendChild(target);

    loadRecaptcha()
      .then((grecaptcha) => {
        if (cancelled) return;
        widgetId.current = grecaptcha.render(target, {
          sitekey: SITE_KEY,
          // The normal widget is a fixed 304px wide and overflows on small phones.
          size: wrapper.clientWidth < 304 ? "compact" : "normal",
          callback: (token) => onChangeRef.current(token),
          "expired-callback": () => onChangeRef.current(null),
          "error-callback": () => onChangeRef.current(null),
        });
      })
      .catch((error) => console.error(error));

    return () => {
      cancelled = true;
      widgetId.current = null;
      target.remove();
      onChangeRef.current(null);
    };
  }, []);

  useEffect(() => {
    if (widgetId.current !== null) window.grecaptcha?.reset(widgetId.current);
  }, [resetKey]);

  if (!SITE_KEY) return null;
  return <div ref={wrapperRef} className={`w-full ${className}`} />;
}

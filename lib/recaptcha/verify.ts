type VerifyResult = { ok: true } | { ok: false; status: number; error: string };

let warned = false;

/** Verifies a reCAPTCHA v2 token with Google. Must only run on the server. */
export async function verifyRecaptcha(token: unknown): Promise<VerifyResult> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;

  if (!secret) {
    // Neither key set: feature is off, so deploying before the keys exist doesn't break the forms.
    if (!process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) {
      if (!warned) {
        console.warn("reCAPTCHA is DISABLED: set NEXT_PUBLIC_RECAPTCHA_SITE_KEY and RECAPTCHA_SECRET_KEY.");
        warned = true;
      }
      return { ok: true };
    }
    console.error("NEXT_PUBLIC_RECAPTCHA_SITE_KEY is set but RECAPTCHA_SECRET_KEY is missing.");
    return { ok: false, status: 500, error: "Form verification is unavailable. Please try again later." };
  }

  if (typeof token !== "string" || !token) {
    return { ok: false, status: 400, error: "Please complete the “I'm not a robot” check." };
  }

  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`siteverify returned ${res.status}`);
    const data = (await res.json()) as { success?: boolean };
    return data.success
      ? { ok: true }
      : { ok: false, status: 400, error: "Verification failed or expired. Please try the check again." };
  } catch (error) {
    console.error("reCAPTCHA verification error:", error);
    return { ok: false, status: 503, error: "Couldn't verify the form right now. Please try again." };
  }
}

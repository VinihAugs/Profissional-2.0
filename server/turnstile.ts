type TurnstileVerifyResponse = {
  success: boolean;
  "error-codes"?: string[];
  challenge_ts?: string;
  hostname?: string;
  action?: string;
  cdata?: string;
};

export async function verifyTurnstileToken(opts: {
  token: string;
  ip?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return { ok: false, error: "TURNSTILE_SECRET_KEY is not configured" };
  }

  const form = new URLSearchParams();
  form.set("secret", secret);
  form.set("response", opts.token);
  if (opts.ip) form.set("remoteip", opts.ip);

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: form,
  });

  if (!res.ok) {
    return { ok: false, error: `Turnstile verify failed (${res.status})` };
  }

  const data = (await res.json()) as TurnstileVerifyResponse;
  if (!data.success) {
    const codes = data["error-codes"]?.join(", ") || "unknown";
    return { ok: false, error: `Turnstile rejected: ${codes}` };
  }

  return { ok: true };
}



export async function verify(token: string) {
  const { TURNSTILE_SECRET_KEY: secret, TURNSTILE_HOSTNAME: hostname } =
    process.env;
  if (!secret || !hostname) return false;
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(4500),
    },
  );
  if (!response.ok) throw Error("Verification unavailable");
  const result = (await response.json()) as {
    success?: boolean;
    hostname?: string;
    action?: string;
  };
  return (
    result.success === true &&
    result.action === "contact" &&
    result.hostname === hostname
  );
}

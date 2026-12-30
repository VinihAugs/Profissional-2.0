import type { Message } from "../shared/routes.js";
export async function notify({ email, name, message }: Message) {
  const { RESEND_API_KEY, FROM_EMAIL, CONTACT_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_EMAIL || !FROM_EMAIL) return;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(3500),
    headers: {
      Authorization: "Bearer " + RESEND_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to: [CONTACT_EMAIL],
      reply_to: email,
      subject: "Portfolio contact",
      text: [name, email, message].join("\n"),
    }),
  });
  if (!response.ok) throw Error("Notification unavailable");
}

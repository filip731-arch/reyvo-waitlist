import { Resend } from "resend";

let resendClient: Resend | null = null;

function getResendClient(): Resend {
  if (resendClient) {
    return resendClient;
  }

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not set.");
  }

  resendClient = new Resend(apiKey);

  return resendClient;
}

export async function sendWelcomeEmail(to: string): Promise<void> {
  const resend = getResendClient();

  const { error } = await resend.emails.send({
    from: "Reyvo <onboarding@resend.dev>",
    to,
    subject: "You're on the Reyvo waitlist",
    text: [
      "Thanks for joining the Reyvo waitlist.",
      "",
      "We're building analytics designed specifically for small businesses running Meta ads.",
      "",
      "We'll reach out when early access opens.",
      "",
      "— Reyvo",
    ].join("\n"),
  });

  if (error) {
    throw error;
  }
}


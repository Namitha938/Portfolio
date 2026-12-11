/**
 * Vercel Serverless Function for sending contact form emails via Resend.
 *
 * Environment variables required in Vercel Project Settings:
 * - RESEND_API_KEY: API key from https://resend.com
 * - CONTACT_TO_EMAIL (optional): defaults to namithaaa444@gmail.com
 * - CONTACT_FROM_EMAIL (optional): defaults to onboarding@resend.dev
 *
 * When RESEND_API_KEY is not configured, returns HTTP 503 so the frontend
 * gracefully falls back to opening the visitor's email client (mailto:).
 */

interface ContactRequestBody {
  name?: string;
  email?: string;
  message?: string;
}

export default async function handler(req: { method?: string; body?: ContactRequestBody }, res: {
  status: (code: number) => { json: (data: unknown) => void };
}) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Email service not configured', fallback: 'mailto' });
  }

  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim();
  const message = String(req.body?.message ?? '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  const toEmail = process.env.CONTACT_TO_EMAIL || 'namithaaa444@gmail.com';
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `Portfolio Inquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(502).json({ error: 'Failed to send email', detail: errorText });
    }

    return res.status(200).json({ ok: true, message: 'Email sent successfully.' });
  } catch (err) {
    return res.status(500).json({
      error: 'Unexpected server error',
      detail: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}

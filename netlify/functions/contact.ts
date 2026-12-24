const RESEND_API_URL = 'https://api.resend.com/emails';
const DEFAULT_FROM = 'Portfolio Contact <onboarding@resend.dev>';
const MAX_MESSAGE_LENGTH = 2000;

type ApiResponse = { ok: true } | { ok: false; error: string };

function jsonResponse(
  status: number,
  body: ApiResponse,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse(
      405,
      { ok: false, error: 'method_not_allowed' },
      { allow: 'POST' }
    );
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().startsWith('application/json')) {
    return jsonResponse(415, { ok: false, error: 'unsupported_media_type' });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse(400, { ok: false, error: 'invalid_payload' });
  }

  if (typeof payload !== 'object' || payload === null) {
    return jsonResponse(400, { ok: false, error: 'invalid_payload' });
  }

  const { message, website } = payload as Record<string, unknown>;

  if (typeof website === 'string' && website.trim() !== '') {
    return jsonResponse(200, { ok: true });
  }

  if (typeof message !== 'string') {
    return jsonResponse(400, { ok: false, error: 'invalid_message' });
  }

  const trimmedMessage = message.trim();
  if (trimmedMessage.length === 0) {
    return jsonResponse(400, { ok: false, error: 'invalid_message' });
  }
  if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
    return jsonResponse(400, { ok: false, error: 'message_too_long' });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM;

  if (!apiKey || !to) {
    console.error(
      'Contact form is missing RESEND_API_KEY or CONTACT_TO_EMAIL.'
    );
    return jsonResponse(500, { ok: false, error: 'server_not_configured' });
  }

  try {
    const resendResponse = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to,
        subject: 'New message from your portfolio',
        text: trimmedMessage,
      }),
    });

    if (!resendResponse.ok) {
      console.error(
        `Resend rejected the contact email with status ${resendResponse.status}.`
      );
      return jsonResponse(502, { ok: false, error: 'send_failed' });
    }

    return jsonResponse(200, { ok: true });
  } catch (error) {
    console.error(
      'Failed to reach Resend.',
      error instanceof Error ? error.name : 'Unknown error'
    );
    return jsonResponse(502, { ok: false, error: 'send_failed' });
  }
}

export const config = { path: '/api/contact' };

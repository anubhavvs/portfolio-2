// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import contactHandler from './functions/contact.ts';

const CONTACT_URL = 'http://localhost/api/contact';

function post(
  body: unknown,
  options: { method?: string; contentType?: string } = {}
): Request {
  const method = options.method ?? 'POST';
  return new Request(CONTACT_URL, {
    method,
    headers: {
      'content-type': options.contentType ?? 'application/json',
    },
    ...(method === 'GET'
      ? {}
      : { body: typeof body === 'string' ? body : JSON.stringify(body) }),
  });
}

describe('contact Netlify function', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubEnv('RESEND_API_KEY', 're_test_key');
    vi.stubEnv('CONTACT_TO_EMAIL', 'owner@example.test');
    vi.stubEnv('CONTACT_FROM_EMAIL', 'Portfolio <contact@example.test>');
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('sends a trimmed message through Resend', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ id: 'email_1' }), { status: 200 })
    );

    const response = await contactHandler(
      post({ message: '  Hello there  ', website: '' })
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({
      Authorization: 'Bearer re_test_key',
      'Content-Type': 'application/json',
    });
    expect(JSON.parse(String(init.body))).toEqual({
      from: 'Portfolio <contact@example.test>',
      to: 'owner@example.test',
      subject: 'New message from your portfolio',
      text: 'Hello there',
    });
  });

  it('falls back to the Resend onboarding sender when CONTACT_FROM_EMAIL is unset', async () => {
    vi.stubEnv('CONTACT_FROM_EMAIL', '');
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }));

    const response = await contactHandler(post({ message: 'Hello' }));

    expect(response.status).toBe(200);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body)).from).toBe(
      'Portfolio Contact <onboarding@resend.dev>'
    );
  });

  it('rejects invalid submissions without calling Resend', async () => {
    const cases: Array<[Request, number, string]> = [
      [
        post({ message: 'Hello' }, { method: 'GET' }),
        405,
        'method_not_allowed',
      ],
      [
        post({ message: 'Hello' }, { contentType: 'text/plain' }),
        415,
        'unsupported_media_type',
      ],
      [post('{not json'), 400, 'invalid_payload'],
      [post(null), 400, 'invalid_payload'],
      [post({ message: 42 }), 400, 'invalid_message'],
      [post({ message: '   ' }), 400, 'invalid_message'],
      [post({ message: 'x'.repeat(2001) }), 400, 'message_too_long'],
    ];

    for (const [request, status, error] of cases) {
      const response = await contactHandler(request);
      expect(response.status).toBe(status);
      expect(await response.json()).toEqual({ ok: false, error });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('silently accepts a honeypot submission without sending', async () => {
    const response = await contactHandler(
      post({ message: 'Spam', website: 'https://spam.example' })
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns server_not_configured when Resend credentials are missing', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    const response = await contactHandler(post({ message: 'Hello' }));

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      ok: false,
      error: 'server_not_configured',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns send_failed when Resend rejects or cannot be reached', async () => {
    fetchMock.mockResolvedValueOnce(new Response('error', { status: 500 }));
    const rejected = await contactHandler(post({ message: 'Hello' }));
    expect(rejected.status).toBe(502);
    expect(await rejected.json()).toEqual({
      ok: false,
      error: 'send_failed',
    });

    fetchMock.mockRejectedValueOnce(new Error('network down'));
    const unreachable = await contactHandler(post({ message: 'Hello' }));
    expect(unreachable.status).toBe(502);
    expect(await unreachable.json()).toEqual({
      ok: false,
      error: 'send_failed',
    });
  });
});

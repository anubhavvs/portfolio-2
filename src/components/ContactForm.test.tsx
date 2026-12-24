import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ContactForm from './ContactForm';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function responseWithStatus(status: number): Response {
  return new Response(JSON.stringify({ ok: status < 400 }), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

describe('ContactForm', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders one visible message input and an adjacent Send button', () => {
    render(<ContactForm />);

    const input = screen.getByLabelText('Message');
    expect(input).toHaveAttribute('type', 'text');
    const visibleInputs = [...document.querySelectorAll('input')].filter(
      element => element.type !== 'hidden'
    );
    expect(visibleInputs).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
  });

  it('submits once while pending, then clears the field and shows brief feedback', async () => {
    const pending = deferred<Response>();
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockReturnValue(pending.promise);
    const user = userEvent.setup();
    const { container } = render(<ContactForm />);

    const input = screen.getByLabelText('Message');
    await user.type(input, '  Hello there  ');

    const form = container.querySelector('form');
    if (!form) throw new Error('form not rendered');
    fireEvent.submit(form);
    fireEvent.submit(form);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/contact');
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json' });
    expect(JSON.parse(String(init.body))).toEqual({
      message: 'Hello there',
      website: '',
    });
    expect(screen.getByRole('button', { name: 'Sending…' })).toBeDisabled();
    expect(input).toBeDisabled();

    await act(async () => {
      pending.resolve(responseWithStatus(200));
      await pending.promise;
    });

    expect(input).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Sent' })).toBeEnabled();
    expect(screen.getByRole('status')).toHaveTextContent('Message sent');

    await waitFor(
      () => {
        expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
      },
      { timeout: 3500 }
    );
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('keeps the typed message and shows an error when sending fails', async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(responseWithStatus(500));
    const user = userEvent.setup();
    render(<ContactForm />);

    const input = screen.getByLabelText('Message');
    await user.type(input, 'Keep this');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("Couldn't send. Please try again.");
    expect(input).toHaveValue('Keep this');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();

    await user.type(input, '!');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'false');
  });
});

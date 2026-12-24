import { useEffect, useRef, useState, type FormEvent } from 'react';

import styles from './ContactForm.module.css';

const SUCCESS_FEEDBACK_MS = 2000;

type SubmitStatus = 'idle' | 'sending' | 'sent' | 'error';

const ContactForm = () => {
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const submittingRef = useRef(false);
  const sentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(
    () => () => {
      if (sentTimerRef.current !== null) {
        clearTimeout(sentTimerRef.current);
      }
    },
    []
  );

  useEffect(() => {
    if (status === 'error') {
      errorRef.current?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [status]);

  const handleMessageChange = (value: string) => {
    setMessage(value);
    if (status === 'error' || status === 'sent') {
      setStatus('idle');
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const trimmedMessage = message.trim();
    if (trimmedMessage === '') return;

    const website = String(
      new FormData(event.currentTarget).get('website') ?? ''
    );

    if (sentTimerRef.current !== null) {
      clearTimeout(sentTimerRef.current);
      sentTimerRef.current = null;
    }

    submittingRef.current = true;
    setStatus('sending');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmedMessage, website }),
      });
      if (!response.ok) {
        throw new Error(`Contact request failed with ${response.status}`);
      }
      setMessage('');
      setStatus('sent');
      sentTimerRef.current = setTimeout(() => {
        setStatus(current => (current === 'sent' ? 'idle' : current));
        sentTimerRef.current = null;
      }, SUCCESS_FEEDBACK_MS);
    } catch {
      setStatus('error');
    } finally {
      submittingRef.current = false;
    }
  };

  const buttonLabel =
    status === 'sending' ? 'Sending…' : status === 'sent' ? 'Sent' : 'Send';
  const statusMessage =
    status === 'sending'
      ? 'Sending message'
      : status === 'sent'
        ? 'Message sent'
        : '';

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor='contact-message'>
        Message
      </label>
      <div className={styles.row}>
        <input
          id='contact-message'
          name='message'
          type='text'
          className={styles.input}
          placeholder='Your message'
          autoComplete='off'
          maxLength={2000}
          required
          value={message}
          disabled={status === 'sending'}
          aria-invalid={status === 'error'}
          aria-describedby={status === 'error' ? 'contact-error' : undefined}
          onChange={event => handleMessageChange(event.target.value)}
        />
        <button
          type='submit'
          className={styles.button}
          disabled={
            status === 'sending' || (status !== 'sent' && message.trim() === '')
          }
        >
          {buttonLabel}
        </button>
      </div>
      <input type='hidden' name='website' tabIndex={-1} autoComplete='off' />
      {status === 'error' && (
        <p
          id='contact-error'
          ref={errorRef}
          className={styles.error}
          role='alert'
        >
          Couldn't send. Please try again.
        </p>
      )}
      <span className={styles.status} role='status' aria-live='polite'>
        {statusMessage}
      </span>
    </form>
  );
};

export default ContactForm;

import { useState } from 'react';
import { sendContact } from '../../lib/api.js';
import Icon from '../ui/Icon.jsx';

const EMPTY = { name: '', email: '', company: '', topic: 'platform', message: '' };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values) {
  const errors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Enter your name (at least 2 characters).';
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (values.message.trim().length < 10) {
    errors.message = 'Tell us a little more (at least 10 characters).';
  }
  if (values.message.length > 2000) {
    errors.message = 'Keep the message under 2000 characters.';
  }
  return errors;
}

export default function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle');
  const [serverError, setServerError] = useState('');
  const [receivedAt, setReceivedAt] = useState(null);
  const [mailtoHref, setMailtoHref] = useState('');

  function update(field) {
    return (event) => {
      const { value } = event.target;
      setValues((current) => ({ ...current, [field]: value }));
      if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      document.getElementById(`contact-${firstError}`)?.focus();
      return;
    }

    setState('submitting');
    setServerError('');
    setMailtoHref('');
    try {
      const result = await sendContact(values);
      setReceivedAt(result.receivedAt);
      setValues(EMPTY);
      setState('success');
    } catch (error) {
      if (error.errors) setErrors(error.errors);
      if (!error.status || error.status === 404 || error.status === 405) {
        const body = [
          values.message,
          '',
          `From: ${values.name} <${values.email}>`,
          values.company ? `Company: ${values.company}` : '',
          `Topic: ${values.topic}`,
        ]
          .filter(Boolean)
          .join('\n');
        setMailtoHref(
          `mailto:hello@jawadiftikhar.com?subject=${encodeURIComponent('Fleet Tracker enquiry')}&body=${encodeURIComponent(body)}`,
        );
        setServerError('The demo API is not available on this static deployment.');
      } else {
        setServerError(error.message || 'The message could not be sent.');
      }
      setState('error');
    }
  }

  if (state === 'success') {
    return (
      <div className="form-status form-status--ok" role="status">
        <p>
          Message received by the demo server
          {receivedAt ? ` at ${new Date(receivedAt).toISOString().slice(11, 19)} UTC` : ''}.
          This demo does not send email or store your message.
        </p>
        <button type="button" className="link-button" onClick={() => setState('idle')}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <div className="field">
          <label htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={update('name')}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            required
          />
          {errors.name ? (
            <p className="field__error" id="contact-name-error">
              <Icon name="alert" />
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={update('email')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            required
          />
          {errors.email ? (
            <p className="field__error" id="contact-email-error">
              <Icon name="alert" />
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor="contact-company">Company (optional)</label>
          <input
            id="contact-company"
            name="company"
            type="text"
            autoComplete="organization"
            value={values.company}
            onChange={update('company')}
          />
        </div>

        <div className="field">
          <label htmlFor="contact-topic">Topic</label>
          <select id="contact-topic" name="topic" value={values.topic} onChange={update('topic')}>
            <option value="platform">Platform question</option>
            <option value="api">API or integration</option>
            <option value="pricing">Pricing</option>
            <option value="accessibility">Accessibility</option>
            <option value="other">Something else</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="contact-message">Message</label>
        <textarea
          id="contact-message"
          name="message"
          value={values.message}
          onChange={update('message')}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={`contact-message-hint${errors.message ? ' contact-message-error' : ''}`}
          maxLength={2000}
          required
        />
        <p className="field__hint" id="contact-message-hint">
          {values.message.length}/2000 · Plain text, no markup needed.
        </p>
        {errors.message ? (
          <p className="field__error" id="contact-message-error">
            <Icon name="alert" />
            {errors.message}
          </p>
        ) : null}
      </div>

      {state === 'error' ? (
        <div className="form-status form-status--error" role="alert">
          <p>{serverError}</p>
          {mailtoHref ? (
            <p>
              <a href={mailtoHref}>Email this message to hello@jawadiftikhar.com instead</a>
            </p>
          ) : null}
        </div>
      ) : null}

      <div>
        <button type="submit" className="btn btn--signal" disabled={state === 'submitting'}>
          {state === 'submitting' ? 'Sending…' : 'Send message'}
          {state === 'submitting' ? null : <Icon name="arrow" />}
        </button>
      </div>
    </form>
  );
}

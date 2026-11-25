import { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setSuccess('');

    const nextErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Vul alstublieft een naam in van minimaal 2 tekens.';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Vul een geldig e-mailadres in (bijv. naam@voorbeeld.nl).';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Het bericht moet minimaal 10 tekens lang zijn.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setSuccess('Bedankt voor uw bericht! Ik neem zo snel mogelijk contact met je op.');
      setName('');
      setEmail('');
      setMessage('');
    }
  }

  return (
    <section className="contact-card">
      <h2>Neem contact op</h2>
      <p>Heb je een vraag? Stuur me gerust een bericht!</p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="contact-name">Naam</label>
          <input
            type="text"
            id="contact-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((prev) => ({ ...prev, name: '' }));
            }}
            className={errors.name ? 'input-error' : ''}
            aria-invalid={Boolean(errors.name)}
            aria-describedby="contact-name-error"
          />
          {errors.name && (
            <span className="error-message" id="contact-name-error" aria-live="polite">
              {errors.name}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="contact-email">E-mailadres</label>
          <input
            type="email"
            id="contact-email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: '' }));
            }}
            className={errors.email ? 'input-error' : ''}
            aria-invalid={Boolean(errors.email)}
            aria-describedby="contact-email-error"
          />
          {errors.email && (
            <span className="error-message" id="contact-email-error" aria-live="polite">
              {errors.email}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="contact-message">Bericht</label>
          <textarea
            id="contact-message"
            rows={4}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setErrors((prev) => ({ ...prev, message: '' }));
            }}
            className={errors.message ? 'input-error' : ''}
            aria-invalid={Boolean(errors.message)}
            aria-describedby="contact-message-error"
          />
          {errors.message && (
            <span className="error-message" id="contact-message-error" aria-live="polite">
              {errors.message}
            </span>
          )}
        </div>

        <button type="submit" className="submit-btn">
          Verstuur bericht
        </button>

        {success && (
          <p className="success-message" role="status" aria-live="polite">
            {success}
          </p>
        )}
      </form>
    </section>
  );
}


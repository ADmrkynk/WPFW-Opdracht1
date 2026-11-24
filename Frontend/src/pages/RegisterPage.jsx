import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
    const { register } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!email.trim() || !password) {
            setError('Vul zowel een e-mailadres als een wachtwoord in.');
            return;
        }

        setSubmitting(true);
        try {
            const result = await register(email.trim(), password);
            setSuccess(
                `Account ${result.email} is aangemaakt met de rol ${result.role}. Je kunt nu inloggen.`
            );
            setEmail('');
            setPassword('');
        } catch (err) {
            setError(err.message || 'Registreren is mislukt.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="page page-narrow">
            <div className="auth-tabs" role="navigation" aria-label="Inloggen of registreren">
                <NavLink to="/login">Inloggen</NavLink>
                <NavLink to="/register">Registreren</NavLink>
            </div>

            <h1>Registreren</h1>
            <p>
                Nieuwe accounts krijgen automatisch de rol <strong>Gast</strong>.
            </p>

            {error && <p className="alert-error" role="alert">{error}</p>}
            {success && (
                <p className="alert-success" role="status">
                    {success} <Link to="/login">Ga naar inloggen</Link>.
                </p>
            )}

            <form onSubmit={handleSubmit} className="form-card" noValidate>
                <div className="form-field">
                    <label htmlFor="register-email">E-mailadres</label>
                    <input
                        id="register-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />
                </div>

                <div className="form-field">
                    <label htmlFor="register-password">Wachtwoord</label>
                    <input
                        id="register-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                    />
                    <small className="field-hint">
                        Minimaal 6 tekens, inclusief hoofdletter, kleine letter, cijfer en speciaal teken.
                    </small>
                </div>

                <div className="form-actions form-actions-end">
                    <button type="submit" className="btn-primary" disabled={submitting}>
                        {submitting ? 'Bezig met registreren...' : 'Registreren'}
                    </button>
                </div>
            </form>
        </section>
    );
}
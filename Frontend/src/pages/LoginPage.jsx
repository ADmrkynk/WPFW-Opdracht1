import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!email.trim() || !password) {
            setError('Vul zowel je e-mailadres als je wachtwoord in.');
            return;
        }

        setSubmitting(true);
        try {
            await login(email.trim(), password);
            navigate('/projects');
        } catch (err) {
            if (err.status === 401) {
                setError('Ongeldig e-mailadres of wachtwoord.');
            } else {
                setError(err.message || 'Inloggen is mislukt.');
            }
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

            <h1>Inloggen</h1>
            <p>Log in met je portfolio-account.</p>

            {error && <p className="alert-error" role="alert">{error}</p>}

            <form onSubmit={handleSubmit} className="form-card" noValidate>
                <div className="form-field">
                    <label htmlFor="login-email">E-mailadres</label>
                    <input
                        id="login-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />
                </div>

                <div className="form-field">
                    <label htmlFor="login-password">Wachtwoord</label>
                    <input
                        id="login-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />
                </div>

                <div className="form-actions form-actions-end">
                    <button type="submit" className="btn-primary" disabled={submitting}>
                        {submitting ? 'Bezig met inloggen...' : 'Inloggen'}
                    </button>
                </div>
            </form>
        </section>
    );
}
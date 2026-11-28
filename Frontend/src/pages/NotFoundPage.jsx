import { Link } from 'react-router-dom';

export default function NotFoundPage() {
    return (
        <section className="page">
            <h1>Pagina niet gevonden (404)</h1>
            <p>Deze pagina bestaat niet binnen het portfolio.</p>
            <Link to="/" className="btn-primary">Terug naar Home</Link>
        </section>
    );
}
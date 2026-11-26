import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as projectsApi from '../api/projectsApi';
import { useAuth } from '../context/AuthContext';

const PROJECT_IMAGES = {
    mylibrary: '/images/boek.jpg',
    'interactive analytics dashboard': '/images/dashboard.jpg',
    facto: '/images/facto.jpg',
};

function getProjectImage(project) {
    if (project?.imageUrl) return project.imageUrl;
    return PROJECT_IMAGES[project?.title?.trim().toLowerCase()] ?? null;
}

export default function ProjectDetailPage() {
    const { id } = useParams();
    const { canEdit } = useAuth();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function loadProject() {
            setLoading(true);
            setError('');
            setProject(null);
            try {
                const data = await projectsApi.getProjectById(id, controller.signal);
                setProject(data);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setError(err.message || 'Kon project niet ophalen.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadProject();
        return () => controller.abort();
    }, [id]);

    async function handleDelete() {
        if (!project) return;
        const confirmed = window.confirm(
            `Weet je zeker dat je "${project.title}" wilt verwijderen?`
        );
        if (!confirmed) return;

        try {
            await projectsApi.deleteProject(project.id);
            navigate('/projects');
        } catch (err) {
            setError(err.message || 'Verwijderen is mislukt.');
        }
    }

    return (
        <section className="page">
            <Link to="/projects" className="back-link">← Terug naar alle projecten</Link>

            {loading ? (
                <p className="status-muted">Project laden...</p>
            ) : error ? (
                <p className="alert-error" role="alert">{error}</p>
            ) : project ? (
                <article className="detail-card">
                    <span className="tag">{project.category}</span>
                    <h1>{project.title}</h1>
                    <p className="meta">
                        Aangemaakt op: {new Date(project.createdDate).toLocaleDateString('nl-NL')}
                    </p>
                    {getProjectImage(project) && (
                        <img
                            src={getProjectImage(project)}
                            alt={`Screenshot van ${project.title}`}
                            className="project-detail-img"
                        />
                    )}
                    <p className="detail-body">{project.description}</p>
                    <div className="card-actions">
                        <a
                            href={project.gitHubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-primary"
                        >
                            Bekijk op GitHub
                        </a>
                        {canEdit && (
                            <button type="button" onClick={handleDelete} className="btn-danger">
                                Verwijderen
                            </button>
                        )}
                    </div>
                </article>
            ) : null}
        </section>
    );
}
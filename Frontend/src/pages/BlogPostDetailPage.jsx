import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as blogPostsApi from '../api/blogPostsApi';
import { useAuth } from '../context/AuthContext';

export default function BlogPostDetailPage() {
    const { id } = useParams();
    const { canEdit } = useAuth();
    const navigate = useNavigate();

    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function loadPost() {
            setLoading(true);
            setError('');
            setPost(null);
            try {
                const data = await blogPostsApi.getBlogPostById(id, controller.signal);
                setPost(data);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setError(err.message || 'Kon blogpost niet ophalen.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadPost();
        return () => controller.abort();
    }, [id]);

    async function handleDelete() {
        if (!post) return;
        const confirmed = window.confirm(
            `Weet je zeker dat je "${post.title}" wilt verwijderen?`
        );
        if (!confirmed) return;

        try {
            await blogPostsApi.deleteBlogPost(post.id);
            navigate('/blogposts');
        } catch (err) {
            setError(err.message || 'Verwijderen is mislukt.');
        }
    }

    return (
        <section className="page">
            <Link to="/blogposts" className="back-link">← Terug naar alle blogposts</Link>

            {loading ? (
                <p className="status-muted">Blogpost laden...</p>
            ) : error ? (
                <p className="alert-error" role="alert">{error}</p>
            ) : post ? (
                <article className="detail-card">
                    <h1>{post.title}</h1>
                    <p className="meta">
                        Gepubliceerd op:{' '}
                        {new Date(post.publishedDate).toLocaleDateString('nl-NL')}
                    </p>
                    <p className="detail-body">{post.content}</p>
                    {canEdit && (
                        <div className="card-actions">
                            <button type="button" onClick={handleDelete} className="btn-danger">
                                Verwijderen
                            </button>
                        </div>
                    )}
                </article>
            ) : null}
        </section>
    );
}
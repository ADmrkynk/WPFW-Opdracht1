import { useState } from 'react';

export default function BlogPostForm({
    initialPost = null,
    onSubmit,
    onCancel,
    submitLabel = 'Opslaan',
}) {
    const [title, setTitle] = useState(initialPost?.title ?? '');
    const [content, setContent] = useState(initialPost?.content ?? '');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!title.trim() || !content.trim()) {
            setError('Vul zowel een titel als inhoud in.');
            return;
        }

        setSubmitting(true);
        try {
            await onSubmit({
                title: title.trim(),
                content: content.trim(),
            });
        } catch (err) {
            setError(err.message || 'Opslaan is mislukt.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="form-card" noValidate>
            {error && <p className="alert-error" role="alert">{error}</p>}

            <div className="form-field">
                <label htmlFor="blog-title">Titel</label>
                <input
                    id="blog-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
            </div>

            <div className="form-field">
                <label htmlFor="blog-content">Inhoud</label>
                <textarea
                    id="blog-content"
                    rows={6}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                />
            </div>

            <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={submitting}>
                    {submitting ? 'Bezig met opslaan...' : submitLabel}
                </button>
                {onCancel && (
                    <button type="button" onClick={onCancel} className="btn-secondary">
                        Annuleren
                    </button>
                )}
            </div>
        </form>
    );
}
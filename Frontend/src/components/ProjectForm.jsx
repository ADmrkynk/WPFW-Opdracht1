import { useState } from 'react';

export default function ProjectForm({
    initialProject = null,
    onSubmit,
    onCancel,
    submitLabel = 'Opslaan',
}) {
    const [title, setTitle] = useState(initialProject?.title ?? '');
    const [description, setDescription] = useState(initialProject?.description ?? '');
    const [category, setCategory] = useState(initialProject?.category ?? '');
    const [gitHubUrl, setGitHubUrl] = useState(initialProject?.gitHubUrl ?? '');
    const [imageUrl, setImageUrl] = useState(initialProject?.imageUrl ?? '');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setImageUrl(reader.result);
            }
        };
        reader.readAsDataURL(file);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!title.trim() || !description.trim() || !category.trim() || !gitHubUrl.trim()) {
            setError('Vul alle verplichte velden in (titel, beschrijving, categorie en GitHub-URL).');
            return;
        }

        setSubmitting(true);
        try {
            await onSubmit({
                title: title.trim(),
                description: description.trim(),
                category: category.trim(),
                gitHubUrl: gitHubUrl.trim(),
                imageUrl: imageUrl.trim() || null,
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
                <label htmlFor="project-title">Titel</label>
                <input
                    id="project-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
            </div>

            <div className="form-field">
                <label htmlFor="project-category">Categorie</label>
                <input
                    id="project-category"
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Bijv. Backend, Frontend, Fullstack"
                    required
                />
            </div>

            <div className="form-field">
                <label htmlFor="project-github">GitHub-URL</label>
                <input
                    id="project-github"
                    type="url"
                    value={gitHubUrl}
                    onChange={(e) => setGitHubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    required
                />
            </div>

            <div className="form-field">
                <label htmlFor="project-image-url">Afbeelding-URL (optioneel)</label>
                <input
                    id="project-image-url"
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="/images/boek.jpg of https://..."
                />
            </div>

            <div className="form-field">
                <label htmlFor="project-image-file">Of upload een afbeelding (optioneel)</label>
                <input
                    id="project-image-file"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                />
                {imageUrl && (
                    <img
                        src={imageUrl}
                        alt="Voorbeeld van gekozen afbeelding"
                        className="project-thumb"
                    />
                )}
            </div>

            <div className="form-field">
                <label htmlFor="project-description">Beschrijving</label>
                <textarea
                    id="project-description"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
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
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as blogPostsApi from '../api/blogPostsApi';
import BlogPostForm from '../components/BlogPostForm';
import { useAuth } from '../context/AuthContext';

function getFirstParagraphPreview(content, maxLength = 260) {
  if (!content) return '';
  const paragraphs = content
    .split(/\r?\n\s*\r?\n|\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const firstParagraph = paragraphs[0] ?? '';
  if (firstParagraph.length <= maxLength) {
    return paragraphs.length > 1 ? `${firstParagraph}...` : firstParagraph;
  }

  const trimmed = firstParagraph.slice(0, maxLength);
  const lastSpace = trimmed.lastIndexOf(' ');
  return `${(lastSpace > 0 ? trimmed.slice(0, lastSpace) : trimmed)}...`;
}

export default function BlogPostsPage() {
  const { canEdit } = useAuth();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  async function fetchPosts(signal) {
    setLoading(true);
    setError('');
    try {
      const data = await blogPostsApi.getBlogPosts(signal);
      setPosts(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Kon blogposts niet ophalen.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    fetchPosts(controller.signal);
    return () => controller.abort();
  }, []);

  async function handleCreate(dto) {
    await blogPostsApi.createBlogPost(dto);
    setShowCreateForm(false);
    setStatusMessage('Blogpost succesvol toegevoegd.');
    await fetchPosts();
  }

  async function handleUpdate(dto) {
    await blogPostsApi.updateBlogPost(editingPost.id, dto);
    setEditingPost(null);
    setStatusMessage('Blogpost succesvol bijgewerkt.');
    await fetchPosts();
  }

  async function handleDelete(post) {
    const confirmed = window.confirm(
      `Weet je zeker dat je "${post.title}" wilt verwijderen?`
    );
    if (!confirmed) return;

    setError('');
    setStatusMessage('');
    try {
      await blogPostsApi.deleteBlogPost(post.id);
      setStatusMessage(`Blogpost "${post.title}" is verwijderd.`);
      await fetchPosts();
    } catch (err) {
      setError(err.message || 'Verwijderen is mislukt.');
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Mijn Blog &amp; Leerproces</h1>
          <p className="page-subtitle">
            Lees hier over mijn ontdekkingen binnen web development, data
            engineering en mijn reis als student ICT aan De Haagse Hogeschool.
          </p>
        </div>
        {canEdit && !showCreateForm && !editingPost && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setStatusMessage('');
              setShowCreateForm(true);
            }}
          >
            + Nieuwe blogpost
          </button>
        )}
      </div>

      {statusMessage && (
        <p className="alert-success" role="status">{statusMessage}</p>
      )}
      {error && <p className="alert-error" role="alert">{error}</p>}

      {canEdit && showCreateForm && (
        <div className="editor-panel">
          <h2>Nieuwe blogpost toevoegen</h2>
          <BlogPostForm
            submitLabel="Blogpost aanmaken"
            onSubmit={handleCreate}
            onCancel={() => setShowCreateForm(false)}
          />
        </div>
      )}

      {canEdit && editingPost && (
        <div className="editor-panel">
          <h2>Blogpost bewerken: {editingPost.title}</h2>
          <BlogPostForm
            key={editingPost.id}
            initialPost={editingPost}
            submitLabel="Wijzigingen opslaan"
            onSubmit={handleUpdate}
            onCancel={() => setEditingPost(null)}
          />
        </div>
      )}

      {loading ? (
        <p className="status-muted">Blogposts laden...</p>
      ) : posts.length === 0 ? (
        <p className="info-box">Er zijn nog geen blogposts beschikbaar.</p>
      ) : (
        <div className="blog-list">
          {posts.map((post) => (
            <article key={post.id} className="card blog-card">
              <h2>
                <Link to={`/blogposts/${post.id}`}>{post.title}</Link>
              </h2>
              <p className="meta">
                Gepubliceerd op:{' '}
                <time dateTime={post.publishedDate}>
                  {new Date(post.publishedDate).toLocaleDateString('nl-NL', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </time>
              </p>
              <p>{getFirstParagraphPreview(post.content)}</p>
              <div className="card-actions">
                <Link to={`/blogposts/${post.id}`} className="back-link">
                  Lees het hele artikel &rarr;
                </Link>
                {canEdit && (
                  <>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setShowCreateForm(false);
                        setStatusMessage('');
                        setEditingPost(post);
                      }}
                    >
                      Bewerken
                    </button>
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={() => handleDelete(post)}
                    >
                      Verwijderen
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as projectsApi from '../api/projectsApi';
import ProjectForm from '../components/ProjectForm';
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

export default function ProjectsPage() {
  const { canEdit } = useAuth();

  const [projects, setProjects] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  async function fetchProjects(signal) {
    setLoading(true);
    setError('');
    try {
      const data = await projectsApi.getProjects(signal);
      setProjects(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Kon projecten niet ophalen.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    fetchProjects(controller.signal);
    return () => controller.abort();
  }, []);

  async function handleCreate(dto) {
    await projectsApi.createProject(dto);
    setShowCreateForm(false);
    setStatusMessage('Project succesvol toegevoegd.');
    await fetchProjects();
  }

  async function handleUpdate(dto) {
    await projectsApi.updateProject(editingProject.id, dto);
    setEditingProject(null);
    setStatusMessage('Project succesvol bijgewerkt.');
    await fetchProjects();
  }

  async function handleDelete(project) {
    const confirmed = window.confirm(
      `Weet je zeker dat je "${project.title}" wilt verwijderen?`
    );
    if (!confirmed) return;

    setError('');
    setStatusMessage('');
    try {
      await projectsApi.deleteProject(project.id);
      setStatusMessage(`Project "${project.title}" is verwijderd.`);
      await fetchProjects();
    } catch (err) {
      setError(err.message || 'Verwijderen is mislukt.');
    }
  }

  const baseCategories = ['mobile', 'frontend', 'desktop'];
  const extraCategories = projects
    .map((p) => p.category?.trim().toLowerCase())
    .filter((cat) => cat && !baseCategories.includes(cat));
  const categories = [...baseCategories, ...new Set(extraCategories)];

  const filteredProjects =
    selectedCategory === 'all'
      ? projects
      : projects.filter(
          (p) => p.category?.trim().toLowerCase() === selectedCategory
        );

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Mijn Projecten</h1>
          <p className="page-subtitle">
            Hier is een selectie van projecten waar ik in mijn vrije tijd aan heb
            gewerkt.
          </p>
        </div>
        {canEdit && !showCreateForm && !editingProject && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setStatusMessage('');
              setShowCreateForm(true);
            }}
          >
            + Nieuw project
          </button>
        )}
      </div>

      <div
        className="filter-controls"
        role="group"
        aria-label="Filter projecten op categorie"
      >
        <button
          type="button"
          className={`filter-btn ${selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('all')}
        >
          Alles
        </button>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`filter-btn ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </button>
        ))}
      </div>

      {statusMessage && (
        <p className="alert-success" role="status">{statusMessage}</p>
      )}
      {error && <p className="alert-error" role="alert">{error}</p>}

      {canEdit && showCreateForm && (
        <div className="editor-panel">
          <h2>Nieuw project toevoegen</h2>
          <ProjectForm
            submitLabel="Project aanmaken"
            onSubmit={handleCreate}
            onCancel={() => setShowCreateForm(false)}
          />
        </div>
      )}

      {canEdit && editingProject && (
        <div className="editor-panel">
          <h2>Project bewerken: {editingProject.title}</h2>
          <ProjectForm
            key={editingProject.id}
            initialProject={editingProject}
            submitLabel="Wijzigingen opslaan"
            onSubmit={handleUpdate}
            onCancel={() => setEditingProject(null)}
          />
        </div>
      )}

      {loading ? (
        <p className="status-muted">Projecten laden...</p>
      ) : filteredProjects.length === 0 ? (
        <p className="info-box">Er zijn geen projecten gevonden in deze categorie.</p>
      ) : (
        <ul className="card-grid">
          {filteredProjects.map((project) => {
            const imageUrl = getProjectImage(project);
            return (
              <li key={project.id} className="card">
                <span className="tag">{project.category}</span>
                <h2>
                  <Link to={`/projects/${project.id}`}>{project.title}</Link>
                </h2>
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt={`Screenshot van ${project.title}`}
                    className="project-thumb"
                  />
                )}
                <p>{project.description}</p>
                <p>
                  <a
                    href={project.gitHubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="back-link"
                  >
                    Bekijk de code op GitHub &rarr;
                  </a>
                </p>
                <div className="card-actions">
                  <Link to={`/projects/${project.id}`} className="btn-secondary">
                    Details bekijken
                  </Link>
                  {canEdit && (
                    <>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setShowCreateForm(false);
                          setStatusMessage('');
                          setEditingProject(project);
                        }}
                      >
                        Bewerken
                      </button>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => handleDelete(project)}
                      >
                        Verwijderen
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

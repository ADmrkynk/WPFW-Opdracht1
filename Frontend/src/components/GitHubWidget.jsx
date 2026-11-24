import { useEffect, useState } from 'react';

export default function GitHubWidget() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchStats() {
      try {
        const response = await fetch('https://api.github.com/users/ADmrkynk', {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error('Kon gegevens niet ophalen van GitHub.');
        }
        const data = await response.json();
        setUserData(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Er is een fout opgetreden bij het laden van GitHub.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchStats();
    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <div className="github-widget">
        <p className="status-muted">GitHub statistieken laden...</p>
      </div>
    );
  }

  if (error || !userData) {
    return (
      <div className="github-widget">
        <p className="error-message">{error}</p>
      </div>
    );
  }

  return (
    <div className="github-widget">
      <div className="github-status-badge">
        <span className="live-indicator" />
        GitHub
      </div>
      <p className="github-username">@{userData.login}</p>
      <div className="github-metrics">
        <div className="metric-box">
          <span className="metric-number">{userData.public_repos}</span>
          <span className="metric-label">Repositories</span>
        </div>
        <div className="metric-box">
          <span className="metric-number">
            {new Date(userData.created_at).getFullYear()}
          </span>
          <span className="metric-label">Lid sinds</span>
        </div>
      </div>
      <a
        href={userData.html_url}
        target="_blank"
        rel="noreferrer"
        className="github-btn"
      >
        <img src="/images/github.svg" alt="" />
        Bekijk profiel &rarr;
      </a>
    </div>
  );
}


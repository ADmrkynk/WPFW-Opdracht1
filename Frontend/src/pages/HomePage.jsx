import ContactForm from '../components/ContactForm';
import GitHubWidget from '../components/GitHubWidget';

export default function HomePage() {
  return (
    <div className="home-grid">
      <section className="profile-card">
        <div className="profile-banner" />

        <img
          src="/images/profielfoto.jpg"
          alt="Profielfoto van Arda"
          className="profile-img"
        />

        <h1>Hey, ik ben Arda!</h1>
        <p>
          Ik ben ICT-student aan de Haagse Hogeschool met een sterke interesse in
          data engineering en web development. In het weekend sta ik voor de klas
          als leraar in het complementair onderwijs. Daar begeleid ik jonge
          tieners in hun persoonlijke vorming en ontwikkeling. Deze combinatie
          leert me niet alleen om technisch scherp te blijven, maar ook om
          geduldig, empathisch en helder te communiceren.
        </p>
      </section>

      <aside className="skills-aside">
        <h2>Mijn Skills</h2>
        <ul>
          <li>HTML5</li>
          <li>CSS3</li>
          <li>Git &amp; GitHub</li>
          <li>Javascript</li>
        </ul>

        <h2>Interesses</h2>
        <ul>
          <li>Lezen</li>
          <li>Werken aan verschillende development projecten</li>
          <li>Technologie</li>
        </ul>

        <GitHubWidget />
      </aside>

      <ContactForm />
    </div>
  );
}

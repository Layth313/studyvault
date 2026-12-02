import DatabaseNotes from "./components/DatabaseNotes";
import "./Responsive.css";

function App() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#workspace">
        Skip to main content
      </a>

      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              SV
            </span>

            <div>
              <span className="brand-name">StudyVault</span>
              <span className="brand-subtitle">
                Personal study workspace
              </span>
            </div>
          </div>

          <a className="workspace-link" href="#workspace">
            My Workspace
          </a>
        </div>
      </header>

      <main
        className="workspace"
        id="workspace"
        tabIndex={-1}
      >
        <div className="workspace-intro">
          <span className="eyebrow">
            Your learning space
          </span>

          <h1>Your study workspace</h1>

          <p>
            Organize your knowledge, manage your notes
            and track your learning progress.
          </p>
        </div>

        <DatabaseNotes />
      </main>
    </div>
  );
}

export default App;

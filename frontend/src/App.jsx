import Sidebar from './components/Sidebar';
import Header from './components/Header';
import RecordingWorkspace from './components/RecordingWorkspace';
import TranscriptWorkspace from './components/TranscriptWorkspace';
import './App.css';

function App() {
  return (
    <div className="app-shell">
      <Sidebar />

      <main className="app-main">
        <Header />

        <div className="dashboard-content">
          <RecordingWorkspace />
          <TranscriptWorkspace />

          <footer className="dashboard-footer">
            <span>© 2026 VoxFlow</span>
            <span>Speak Naturally. Write Intelligently.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
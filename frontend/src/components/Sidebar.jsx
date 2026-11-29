import { useState } from 'react';
import {
  AudioWaveform,
  LayoutDashboard,
  FileText,
  Clock3,
  Settings,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

function Sidebar() {
  const [activeSection, setActiveSection] = useState('dashboard');

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <AudioWaveform size={25} />
        </div>

        <div>
          <h2>VoxFlow</h2>
          <span>AI VOICE WORKSPACE</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          <a
            href="#dashboard"
            className={`nav-item ${activeSection === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveSection('dashboard')}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </a>

          <a
            href="#transcripts"
            className={`nav-item ${activeSection === 'transcripts' ? 'active' : ''}`}
            onClick={() => setActiveSection('transcripts')}
          >
            <FileText size={19} />
            <span>My Transcripts</span>
          </a>

          <a
            href="#history"
            className={`nav-item ${activeSection === 'history' ? 'active' : ''}`}
            onClick={() => setActiveSection('history')}
          >
            <Clock3 size={19} />
            <span>History</span>
          </a>
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="upgrade-card">
          <div className="upgrade-icon">
            <Sparkles size={19} />
          </div>

          <h3>Write smarter with AI</h3>
          <p>Turn your voice into clear, polished text.</p>

          <span className="upgrade-badge">AI POWERED</span>
        </div>

        <nav className="sidebar-nav">
          <a
            href="#settings"
            className={`nav-item ${activeSection === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveSection('settings')}
          >
            <Settings size={19} />
            <span>Settings</span>
          </a>

          <a
            href="#help"
            className={`nav-item ${activeSection === 'help' ? 'active' : ''}`}
            onClick={() => setActiveSection('help')}
          >
            <HelpCircle size={19} />
            <span>Help & Support</span>
          </a>
        </nav>

        <div className="sidebar-profile">
          <div className="profile-avatar">V</div>
          <div className="profile-details">
            <strong>VoxFlow User</strong>
            <span>Personal Workspace</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
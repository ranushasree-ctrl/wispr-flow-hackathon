import {
  Search,
  Bell,
  ChevronDown,
} from 'lucide-react';
function Header() {
  return (
    <header className="top-header">
      <div className="header-heading">
        <div className="breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-divider">/</span>
          <strong>Dashboard</strong>
        </div>

        <h1>Good to see you! <span>✨</span></h1>
        <p>Your voice, transformed into meaningful words.</p>
      </div>

      <div className="header-actions">
        <div className="header-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search transcripts..."
            aria-label="Search transcripts"
          />
          <span className="search-shortcut">⌘ K</span>
        </div>

        <button className="icon-button notification-button" aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot"></span>
        </button>

        <button className="header-profile" aria-label="User profile">
          <div className="profile-avatar header-avatar">V</div>
          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}

export default Header;
import { useState } from 'react';
import Auth from './components/Auth';
import Chat from './components/Chat';
import YouTubeChannelDownload from './components/YouTubeChannelDownload';
import './App.css';

function App() {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('chatapp_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const handleLogin = (userData) => {
    const u =
      typeof userData === 'string'
        ? { username: userData, firstName: '', lastName: '' }
        : userData;
    localStorage.setItem('chatapp_user', JSON.stringify(u));
    setUser(u);
  };

  const handleLogout = () => {
    localStorage.removeItem('chatapp_user');
    setUser(null);
  };

  const [activeTab, setActiveTab] = useState('chat');

  if (user) {
    return (
      <div className="app-with-tabs">
        <nav className="app-tabs">
          <button
            type="button"
            className={activeTab === 'chat' ? 'active' : ''}
            onClick={() => setActiveTab('chat')}
          >
            Chat
          </button>
          <button
            type="button"
            className={activeTab === 'youtube' ? 'active' : ''}
            onClick={() => setActiveTab('youtube')}
          >
            YouTube Channel Download
          </button>
        </nav>
        {activeTab === 'chat' && (
          <Chat
            username={user.username}
            firstName={user.firstName}
            lastName={user.lastName}
            onLogout={handleLogout}
          />
        )}
        {activeTab === 'youtube' && <YouTubeChannelDownload />}
      </div>
    );
  }
  return <Auth onLogin={handleLogin} />;
}

export default App;

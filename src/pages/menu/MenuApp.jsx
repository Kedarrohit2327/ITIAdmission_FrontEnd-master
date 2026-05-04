import React, { useState } from 'react';
import PropTypes from 'prop-types';
import DynamicMenu from '../../components/menu/DynamicMenu';
import UserManagement from '../../components/menu/UserManagement';

/**
 * MenuApp — main container page for the Menu Management System.
 *
 * userId is intentionally kept flexible:
 *   • Pass it as a prop from a parent route/layout.
 *   • Or swap the line below with your real auth hook, e.g.:
 *       const { userId } = useAuth();
 *
 * The fallback (1) exists only for local dev / demo purposes.
 */
const MenuApp = (props) => {
  // TODO: Replace with actual auth/session context e.g. useAuth() or useSession()
  const currentUserId = props.userId ?? 1;

  const [activeTab, setActiveTab] = useState('menu');

  return (
    <div className="menu-app">
      <header className="app-header">
        <h1>Menu Management System</h1>
        <div className="user-info">
          <span>User ID: {currentUserId}</span>
        </div>
      </header>

      <nav className="tab-navigation">
        <button
          className={`tab-btn ${activeTab === 'menu' ? 'active' : ''}`}
          onClick={() => setActiveTab('menu')}
        >
          Dynamic Menu
        </button>
        <button
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          User Management
        </button>
      </nav>

      <main className="app-content">
        {activeTab === 'menu'  && <DynamicMenu    userId={currentUserId} />}
        {activeTab === 'users' && <UserManagement userId={currentUserId} />}
      </main>
    </div>
  );
};

MenuApp.propTypes = {
  /** Provided by parent route, layout, or auth context. Falls back to 1 in dev. */
  userId: PropTypes.number,
};

export default MenuApp;

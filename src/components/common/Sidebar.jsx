import React from 'react';
import '../../components/index/Sidebar.css';
import logo from '../../images/elgametales.png';

const Sidebar = ({ items = [] }) => {
  return (
    <aside className="app-sidebar">
      <div className="sidebar-top">
        <img src={logo} alt="logo" className="sidebar-logo" />
      </div>
      <nav className="sidebar-nav">
        {items.map((it) => (
          <a key={it.label} href={it.href} className={`sidebar-item ${it.active ? 'active' : ''}`}>
            <span className="sidebar-icon">{it.icon}</span>
            <span className="sidebar-label">{it.label}</span>
          </a>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <a className="sidebar-item" href="#">⚙️ Ajustes</a>
        <a className="sidebar-item" href="#">🚪 Cerrar sesión</a>
      </div>
    </aside>
  );
};

export default Sidebar;

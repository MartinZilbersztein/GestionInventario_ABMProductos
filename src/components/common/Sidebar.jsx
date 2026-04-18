import React from 'react';
import '../../components/common/Sidebar.css';
import logo from '../../images/elgametales.png';
import { Images } from '../../assets/images.jsx';
import { menu } from '../../assets/menu.jsx';
import { Link } from 'react-router-dom';

const Sidebar = () => {
  const { blackImagenAjustes, blackImagenLogOut } = Images;

  return (
    <aside className="app-sidebar">
      <div className="sidebar-top">
        <img src={logo} alt="logo" className="sidebar-logo" />
      </div>

      <nav className="sidebar-nav">
        {menu.map((it) => (
          <Link
            key={it.label}
            to={it.href}
            className={`sidebar-item ${it.active ? 'active' : ''}`}
          >
            <span className="sidebar-icon">
              <img src={it.icon} />
            </span>
            <span className="sidebar-label">{it.label}</span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <Link className="sidebar-item" to="/ajustes">
          <img src={blackImagenAjustes} alt="Ajustes" />
          Ajustes
        </Link>

        <Link className="sidebar-item" to="/logout">
          <img src={blackImagenLogOut} alt="LogOut" />
          Cerrar sesión
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
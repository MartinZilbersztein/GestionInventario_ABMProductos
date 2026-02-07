import React from 'react';
import '../../components/common/Sidebar.css';
import logo from '../../images/elgametales.png';
import {Images} from '../../assets/images.jsx';
import {menu} from '../../assets/menu.jsx';

const Sidebar = () => {
const {blackImagenAjustes, blackImagenLogOut} = Images;
  return (
    <aside className="app-sidebar">
      <div className="sidebar-top">
        <img src={logo} alt="logo" className="sidebar-logo" />
      </div>
      <nav className="sidebar-nav">
        {menu.map((it) => (
          <a key={it.label} href={it.href} className={`sidebar-item ${it.active ? 'active' : ''}`}>
            <span className="sidebar-icon"><img src={it.icon}></img></span>
            <span className="sidebar-label">{it.label}</span>
          </a>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <a className="sidebar-item" href="/ajustes"><img src={blackImagenAjustes} alt="Ajustes"/>Ajustes</a>
        <a className="sidebar-item" href="/logout"><img src={blackImagenLogOut} alt="LogOut"/> Cerrar sesión</a>
      </div>
    </aside>
  );
};

export default Sidebar;

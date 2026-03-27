import React from 'react';
import './DashboardGrid.css';
import StatCard from './StatCard';
import { Images } from '../../assets/images.jsx';
import { Link } from 'react-router-dom';

const DemoCards = () => {
  const {
    imagenDinero,
    imagenCarrito,
    imagenCliente,
    imagenUsuario,
    imagenPlantilla,
    imagenAjustes
  } = Images;

  const cards = [
    { icon: imagenDinero, title: 'Presupuestos', tabla: 'pedidos', color: '#3b82f6', path: '/presupuestos' },
    { icon: imagenCarrito, title: 'Productos', tabla: 'productos', color: '#b8860b', path: '/productos' },
    { icon: imagenCliente, title: 'Clientes', tabla: 'clientes', color: '#10b981', path: '/clientes' },
    { icon: imagenUsuario, title: 'Usuarios', tabla: 'usuarios', color: '#ef476f', path: '/usuarios' },
    { icon: imagenPlantilla, title: 'Plantilla', tabla: 'plantilla', color: '#8b5cf6', path: '/plantilla' },
    { icon: imagenAjustes, title: 'Ajustes', tabla: 'ajustes', color: '#6b7280', path: '/ajustes' },
  ];


  return (
    <div className="dashboard-grid">
      {cards.map((c) => (
        <Link
          key={c.title}
          to={c.path}
          style={{ textDecoration: 'none', width: '100%' }}
        >
          <StatCard
            icon={c.icon}
            title={c.title}
            color={c.color}
          />
        </Link>
      ))}
    </div>
  );
};

export default DemoCards;
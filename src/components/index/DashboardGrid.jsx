import React from 'react';
import './DashboardGrid.css';
import StatCard from './StatCard';

const DemoCards = () => {
  const cards = [
    {icon: '💲', title: 'Presupuestos', value: 241, color: '#3b82f6'},
    {icon: '🛒', title: 'Productos', value: 18, color: '#b8860b'},
    {icon: '😊', title: 'Clientes', value: 45, color: '#10b981'},
    {icon: '👤', title: 'Usuarios', value: 4, color: '#ef476f'},
    {icon: '✏️', title: 'Plantilla', value: 1, color: '#8b5cf6'},
    {icon: '⚙️', title: 'Ajustes', value: 18, color: '#6b7280'},
  ];

  return (
    <div className="dashboard-grid">
      {cards.map((c) => (
        <a key={c.title} href={`/${c.title.toLowerCase()}`} style={{textDecoration:'none', width:'100%'}}>
          <StatCard icon={c.icon} title={c.title} value={c.value} color={c.color} />
        </a>
      ))}
    </div>
  );
};

export default DemoCards;

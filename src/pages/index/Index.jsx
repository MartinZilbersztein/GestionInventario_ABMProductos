import React from 'react';
import Sidebar from '../../components/common/Sidebar';
import Header from '../../components/common/Header';
import DashboardGrid from '../../components/index/DashboardGrid';
import '../../components/index/Sidebar.css';
import '../../components/index/Header.css';
import '../../components/index/DashboardGrid.css';
import '../../components/index/StatCard.css';
import './index.css';

const Index = () => {
  const menu = [
    {label: 'Inicio', href: '/', icon: '🏠', active: true},
    {label: 'Presupuestos', href: '/presupuestos', icon: '📄'},
    {label: 'Productos', href: '/productos', icon: '🛒'},
    {label: 'Clientes', href: '/clientes', icon: '😊'},
    {label: 'Usuarios', href: '/usuarios', icon: '👤'},
    {label: 'Plantilla', href: '/plantilla', icon: '✏️'},
  ];

  return (
    <div style={{display:'flex',minHeight:'100vh',background:'#f3f4f6'}}>
      <Sidebar items={menu} />
      <main className="app-main" style={{flex:1}}>
        <Header title="Inicio" />
        <section style={{marginTop:24, padding:0, width:'100%'}}>
          <div className="dashboard-panel" style={{padding:'24px 32px'}}>
            <DashboardGrid />
          </div>
        </section>
      </main>
    </div>
  );
};

export default Index;

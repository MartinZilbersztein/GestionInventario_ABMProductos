import Sidebar from '../../components/common/Sidebar';
import Header from '../../components/common/Header';
import DashboardGrid from '../../components/index/DashboardGrid';
import '../../components/common/Sidebar.css';
import '../../components/common/Header.css';
import '../../components/index/DashboardGrid.css';
import '../../components/index/StatCard.css';
import '../index/index.css';
const Index = () => {
  return (
  <div style={{display:'flex', minHeight: '100vh', height: '100vh', width: '100vw', background:'#f3f4f6'}}>
      <Sidebar/>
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

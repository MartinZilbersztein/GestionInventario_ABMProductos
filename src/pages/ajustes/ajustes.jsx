import Sidebar from '../../components/common/Sidebar';
import Header from '../../components/common/Header';
import '../../components/common/Sidebar.css';
import '../../components/common/Header.css';
import { useTheme } from "../../contexts/ThemeContext";

const Ajustes = () => {
  const { theme, setTheme } = useTheme();

  function toggleTheme(e){
    localStorage.setItem("theme", e.target.checked ? "dark" : "light");
    setTheme(e.target.checked ? "dark" : "light");
  }

  return (
  <div style={{display:'flex', minHeight: '100vh', height: '100vh', width: '100vw'}}>
      <Sidebar/>
      <main className="app-main" style={{flex:1}}>
        <Header title="Ajustes" />
        <section style={{marginTop:24, padding:0, width:'100%'}}>
          <div className="dashboard-panel" style={{padding:'24px 32px'}}>
            <label><input type="checkbox" onClick={toggleTheme} defaultChecked={theme == "dark"}/> Modo oscuro</label>
          </div>
        </section>
      </main>
  </div>
  );
};

export default Ajustes;

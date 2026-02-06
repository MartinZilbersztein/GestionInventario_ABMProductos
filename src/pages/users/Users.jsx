import React, { useEffect, useState } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { supabase } from "../../database/supabase.js";

const Clientes = () => {
  const [usuarios, setUsuarios] = useState([]);

  useEffect(() => {
    const listarUsuarios = async () => {
      const { data, error } = await supabase.from("usuarios").select("*");
      if (error) {
        console.error("Error al obtener clientes:", error);
      } else {
        setUsuarios(data);
      }
    };
    listarUsuarios();
  }, []);

  return (
    <div className="clientes-page">
      <Sidebar />
      <main className="app-main">
        <Header title="Usuarios" />
        <div className="color-line-productos"></div>
        <section className="clientes-section">
          <div className="clientes-container">

            <div className="tabla-estatica tabla-productos">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.map((u, i) => (
                      <tr key={i}>
                        <td>{u.id}</td>
                        <td>{u.nombre}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
            </div>

            <div className="clientes-pagination">
              <button className="btn btn-secondary">Anterior</button>
              <span>Página 1 de 5</span>
              <button className="btn btn-secondary">Siguiente</button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Clientes;

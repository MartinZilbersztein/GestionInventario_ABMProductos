import React, { useEffect, useState } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { supabase } from "../../database/supabase.js";

const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  useEffect(() => {
    const listarClientes = async () => {
      const { data, error } = await supabase
        .from("Clientes") // el nombre exacto de la tabla
        .select("*"); // trae todos los campos

      if (error) {
        console.error("Error al obtener clientes:", error);
      } else {
        setClientes(data);
        console.log("Clientes:", data);
      }
    };
    listarClientes();
  }, []);
  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        height: "100vh",
        width: "100vw",
        background: "#f3f4f6",
      }}
    >
      <Sidebar />
      <main className="app-main" style={{ flex: 1 }}>
        <Header title="Clientes" />
        <section style={{ marginTop: 24, padding: 0, width: "100%" }}>
          <div className="clientes-container">
            <div className="clientes-header">
              <div className="clientes-actions">
                <button className="btn btn-primary">Añadir cliente</button>
                <button className="btn btn-secondary">Filtros</button>
              </div>
            </div>

            <div className="clientes-table">
              <table>
                <thead>
                  <tr>
                    <th>Empresa</th>
                    <th>Localidad</th>
                    <th>Contacto</th>
                    <th>Persona de contacto</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {clientes.map((c, i) => (
                    <tr key={i}>
                      <td>{c.nombre}</td>
                      <td>{c.localidad}</td>
                      <td>{c.contacto}</td>
                      <td>{c.personaContacto}</td>
                      <td>
                        <button className="btn-delete">Eliminar</button>
                      </td>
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

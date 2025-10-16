import React, { useEffect, useState } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { supabase } from "../../database/supabase.js";
import { FaTrashAlt } from "react-icons/fa";

const Clientes = () => {
  const [clientes, setClientes] = useState([]);

  useEffect(() => {
    const listarClientes = async () => {
      const { data, error } = await supabase.from("clientes").select("*");
      if (error) {
        console.error("Error al obtener clientes:", error);
      } else {
        setClientes(data);
      }
    };
    listarClientes();
  }, []);

  return (
    <div className="clientes-page">
      <Sidebar />
      <main className="app-main">
        <Header title="Clientes" />
        <div className="color-line" />
        <section className="clientes-section">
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
                    <th className="eliminar-col">Eliminar</th>
                  </tr>
                </thead>
                <tbody>
                  {clientes.map((c, i) => (
                    <tr key={i}>
                      <td>{c.nombre}</td>
                      <td>{c.localidad}</td>
                      <td>{c.contacto}</td>
                      <td>{c.persona_contacto}</td>
                      <td className="eliminar">
                        <FaTrashAlt size={18} />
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

import React, { useEffect, useState } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { supabase } from "../../database/supabase.js";
import { FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";

const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [formAbierto, setFormAbierto] = useState(false);

  const pageSize = 10; // cantidad de clientes por página

  // Función para obtener clientes
  const listarClientes = async (pageNumber = 1) => {
    setIsLoading(true);
    const from = (pageNumber - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await supabase
      .from("clientes")
      .select("*", { count: "exact" })
      .range(from, to);

    if (error) {
      console.error("Error al obtener clientes:", error);
    } else {
      setClientes(data);
      setTotalCount(count);
    }
    setIsLoading(false);
  };

  const eliminarCliente = async (id) => {
    console.log(id);
    const { data, error } = await supabase.from("clientes").delete().eq("id", id).select();
    if (error) {
      console.error("Error al eliminar cliente:", error);
    } else {
      console.log(data);
      listarClientes(page); // Refrescar la lista después de eliminar
    }
  };
  const agregarCliente = async (cliente) => {
    const { data, error } = await supabase.from("clientes").insert([cliente]).select();
    if (error) {
      console.error("Error al agregar cliente:", error);
    } else {
      console.log(data);
      listarClientes(page); // Refrescar la lista después de agregar
    }
  };
  useEffect(() => {
    listarClientes(page);
  }, [page]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="clientes-page">
      <Form
        isOpen={formAbierto}
        title="Nuevo cliente"
        fields={[
          { name: "nombre", label: "Nombre", required: true },
          { name: "contacto", label: "Contacto", type: "number", required: true },
          { name: "localidad", label: "Localidad" },
          { name: "persona_contacto", label: "Persona de contacto" },
        ]}
        onSubmit={agregarCliente}
        onClose={() => setFormAbierto(false)}
      />

      <Sidebar />
      <main className="app-main">
        <Header title="Clientes" />
        <div className="color-line"></div>
        <section className="clientes-section">
          <div className="clientes-container">
            <div className="clientes-header">
              <div className="clientes-actions">
                <button className="btn btn-primary" onClick={() => setFormAbierto(true)}>
                  Añadir cliente
                </button>
                <button className="btn btn-secondary">Filtros</button>
              </div>
            </div>

            <div className="clientes-table">
              {isLoading ? (
                <p>Cargando clientes...</p>
              ) : (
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
                          <FaTrashAlt
                            size={19}
                            color="#b91c1c"
                            onClick={() => eliminarCliente(c.id)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="clientes-pagination">
              <button
                className={page === 1 ? "disabled" : "enabled"}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
              >
                Anterior
              </button>

              <span>
                Página {page} de {totalPages || 1}
              </span>

              <button
                className={page === totalPages ? "disabled" : "enabled"}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
              >
                Siguiente
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Clientes;

import React, { useEffect, useState } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { supabase } from "../../database/supabase.js";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";

const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [formAbierto, setFormAbierto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [errorFormAbierto, setErrorFormAbierto] = useState(false);

  const pageSize = 10; // cantidad de clientes por página

  // Función para obtener clientes
  const listarClientes = async (pageNumber = 1) => {
    setIsLoading(true);
    const from = (pageNumber - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await supabase
      .from("clientes")
      .select("*", { count: "exact" })
      .range(from, to)
      .order("id", { ascending: true });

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
  const editarCliente = async (c) => {
    console.log(c);
    setClienteEditando(c);
    setModoEdicion(true);
    setFormAbierto(true);
  };
  const actualizarCliente = async (cliente) => {
    console.log(cliente);
    const { error } = await supabase.from("clientes").update(cliente).eq("id", clienteEditando.id);

    if (error) {
      console.error("Error al actualizar cliente:", error);
    } else {
      listarClientes(page);
    }

    setFormAbierto(false);
    setClienteEditando(null);
    setModoEdicion(false);
  };
  useEffect(() => {
    listarClientes(page);
  }, [page]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="clientes-page">
      {console.log(clienteEditando)}
      <Form
        isOpen={formAbierto}
        title={modoEdicion ? "Editar cliente" : "Nuevo cliente"}
        fields={[
          {
            name: "nombre",
            label: "Nombre",
            required: true,
            defaultValue: clienteEditando?.nombre || "",
          },
          {
            name: "contacto",
            label: "Contacto",
            type: "number",
            required: true,
            defaultValue: clienteEditando?.contacto || "",
          },
          {
            name: "localidad",
            label: "Localidad",
            required: true,
            defaultValue: clienteEditando?.localidad || "",
          },
          {
            name: "persona_contacto",
            label: "Persona de contacto",
            required: true,
            defaultValue: clienteEditando?.persona_contacto || "",
          },
        ]}
        onSubmit={modoEdicion ? actualizarCliente : agregarCliente}
        onClose={() => {
          setFormAbierto(false);
          setClienteEditando(null);
          setModoEdicion(false);
          setErrorFormAbierto(false);
        }}
        errorFormAbierto={errorFormAbierto}
        setErrorFormAbierto={setErrorFormAbierto}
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
                      <th>Editar</th>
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
                          <FaEdit size={19} color="black" onClick={() => editarCliente(c)} />
                        </td>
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

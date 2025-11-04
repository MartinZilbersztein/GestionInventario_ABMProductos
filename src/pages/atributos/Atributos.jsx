import { useEffect } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";
import { useDB } from "../../contexts/DBContext";

const Atributos = () => {
  const pageSize = 10;
  const tabla = "elementos";
  const {
    lista,
    isLoading,
    page,
    setPage,
    totalCount,
    formAbierto,
    setFormAbierto,
    objetoEditando,
    setObjetoEditando,
    modoEdicion,
    setModoEdicion,
    errorFormAbierto,
    setErrorFormAbierto,
    textoErrorFormAbierto,
    setTextoErrorFormAbierto,
    listarDB,
    eliminarListaDB,
    agregarListaDB,
    editarObjetoDB,
    actualizarObjetoDB,
  } = useDB();


  useEffect(() => {
    listarDB(page, tabla);
  }, [page]);


// Normaliza una palabra/label: trim, lowercase, espacios -> _
const normalizarAtributo = (s) =>
  s.trim().toLowerCase().replace(/\s+/g, "_");
const castearFormAtributos = (formData) => {
  const rawAtributos = (formData.atributos || "").trim();
  const rawValores = (formData.valores_posibles || "").trim();

  if (!formData.nombre || !rawAtributos) {
    return { __error: "Completar nombre y atributos." };
  }

  const atributosArray = rawAtributos
    .split("-")
    .map((a) => a.trim())
    .filter((a) => a !== "");

  if (atributosArray.length === 0) {
    return { __error: "No se detectaron atributos válidos." };
  }

  // 🔹 Normalizar y ordenar alfabéticamente los atributos
  const atributosNormalizados = atributosArray
    .map(normalizarAtributo)
    .sort((a, b) => a.localeCompare(b));

  const gruposValores = rawValores.length
    ? rawValores.split("-").map((g) => g.trim())
    : [];

  if (gruposValores.length === 0) {
    const valoresObj = {};
    atributosNormalizados.forEach((at) => (valoresObj[at] = []));
    return {
      nombre: formData.nombre.trim(),
      atributos: atributosNormalizados.join("-"),
      valores_posibles: valoresObj,
    };
  }

  if (gruposValores.length !== atributosNormalizados.length) {
    return {
      __error:
        "La cantidad de grupos en 'Valores posibles' no coincide con la cantidad de atributos.",
    };
  }

  const valoresObj = {};
  for (let i = 0; i < atributosNormalizados.length; i++) {
    const grupo = gruposValores[i];
    if (!grupo) {
      valoresObj[atributosNormalizados[i]] = [];
      continue;
    }
    const valores = grupo
      .split(",")
      .map((v) => {
        const val = v.trim();
        return val ? val.charAt(0).toUpperCase() + val.slice(1).toLowerCase() : "";
      })
      .filter((v) => v !== "");

    valoresObj[atributosNormalizados[i]] = valores;
  }

  return {
    nombre: formData.nombre.trim(),
    atributos: atributosNormalizados.join("-"), // 🔹 ahora guardados alfabéticamente
    valores_posibles: valoresObj,
  };
};


  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="clientes-page">
      <Form
        isOpen={formAbierto}
        title={modoEdicion ? "Editar atributo" : "Nuevo atributo"}
        fields={[
          {
            name: "nombre",
            label: "Nombre",
            required: true,
            defaultValue: objetoEditando?.nombre || "",
          },
         {
  name: "atributos",
  label: "Atributos",
  required: true,
  defaultValue: objetoEditando?.atributos
    ? objetoEditando.atributos.replace(/_/g, " ")
    : "",
},

         {
  name: "valores_posibles",
  label: "Valores posibles",
  required: true,
  defaultValue: objetoEditando?.valores_posibles
    ? Object.values(objetoEditando.valores_posibles)
        .map((arr) => arr.join(","))
        .join(" - ")
    : "",
},
 
        ]}
        onSubmit={modoEdicion ? actualizarObjetoDB : agregarListaDB}
        onClose={() => {
          setFormAbierto(false);
          setObjetoEditando(null);
          setModoEdicion(false);
          setErrorFormAbierto(false);
        }}
        errorFormAbierto={errorFormAbierto}
        setErrorFormAbierto={setErrorFormAbierto}
        nombreTabla={tabla}
        modoEdicion={modoEdicion}
        objetoEditando={objetoEditando}
        preSubmit = {castearFormAtributos}
        textoErrorFormAbierto={textoErrorFormAbierto}
        setTextoErrorFormAbierto={setTextoErrorFormAbierto}
      />

      <Sidebar />
      <main className="app-main">
        <Header title="Atributos" />
        <div className="color-line-clientes"></div>
        <section className="clientes-section">
          <div className="clientes-container">
            <div className="clientes-header">
              <div className="clientes-actions">
                <button className="btn btn-primary" onClick={() => setFormAbierto(true)}>
                  Añadir atributo
                </button>
                <button className="btn btn-secondary">Filtros</button>
              </div>
            </div>

            <div className="tabla-estatica tabla-atributos">
              {isLoading ? (
                <p>Cargando atributos...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Atributos</th>
                      <th>Valores posibles</th>
                      <th>Precio</th>
                      <th className="col-editar">Editar</th>
                      <th className="col-eliminar">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
  {lista.map((c, i) => (
  <tr key={i}>
    <td>{c.nombre}</td>

    {/* Mostrar los atributos con formato legible */}
   <td>
  {typeof c.atributos === "string"
    ? c.atributos
        .split("-") // separa por cada atributo
        .map((attr) =>
          attr
            .trim()
            .replace(/_/g, " ") // reemplaza "_" por espacio
            .replace(/\b\w/g, (l) => l.toUpperCase()) // primera letra en mayúscula
        )
        .join(", ") // une con coma y espacio
    : Array.isArray(c.atributos)
    ? c.atributos
        .map((attr) =>
          attr
            .replace(/_/g, " ")
            .replace(/\b\w/g, (l) => l.toUpperCase())
        )
        .join(", ")
    : String(c.atributos)}
</td>
 

    {/* Mostrar los valores posibles con nombres legibles */}
    <td>
      {c.valores_posibles
        ? Object.entries(c.valores_posibles).map(([key, values]) => (
            <div key={key}>
              <strong>
                {key
                  .replace(/_/g, " ")
                  .replace(/\b\w/g, (l) => l.toUpperCase())}
                :
              </strong>{" "}
              {Array.isArray(values)
                ? values.join(", ")
                : JSON.stringify(values)}
            </div>
          ))
        : ""}
    </td>

    <td>${c.precio}</td>

    <td className="col-editar">
      <FaEdit size={19} color="black" onClick={() => editarObjetoDB(c)} />
    </td>
    <td className="col-eliminar">
      <FaTrashAlt
        size={19}
        color="#b91c1c"
        onClick={() => eliminarListaDB(c.id, tabla)}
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
export default Atributos;

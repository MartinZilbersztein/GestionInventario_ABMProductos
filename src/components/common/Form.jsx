import React, { useEffect, useState } from "react";
import "./Form.css"; // asume que tienes estilos; ver notas abajo

const Form = ({
  isOpen = false,
  onClose,
  title,
  fields = [],
  onSubmit,
  preSubmit, // opcional: función para transformar formValues antes de enviar
  errorFormAbierto,
  setErrorFormAbierto,
  nombreTabla,
  objetoEditando,
  textoErrorFormAbierto,
  setTextoErrorFormAbierto,
  rpcName = null,
}) => {
  // Inicializar valores del formulario desde fields[].defaultValue o ''
  const [idEditando, setIdEditando] = useState(null);
  const initialValues = {};
  fields.forEach((f) => {
    // Si objetoEditando tiene valor preferimos eso (ej: edición)
    if (objetoEditando && objetoEditando[f.name] !== undefined && objetoEditando[f.name] !== null) {
      initialValues[f.name] = objetoEditando[f.name];
    } else {
      initialValues[f.name] = f.defaultValue !== undefined ? f.defaultValue : "";
    }
  });

  const [formValues, setFormValues] = useState(initialValues);
  const [hayCambios, setHayCambios] = useState(false);

  // Si cambia objetoEditando o fields, re-inicializamos (cuando abren el modal en edición)
  useEffect(() => {
    setIdEditando(objetoEditando ? objetoEditando.id : null);
    console.log(idEditando);
  });
  useEffect(() => {
    const next = {};
    fields.forEach((f) => {
      if (
        objetoEditando &&
        objetoEditando[f.name] !== undefined &&
        objetoEditando[f.name] !== null
      ) {
        next[f.name] = objetoEditando[f.name];
      } else {
        next[f.name] = f.defaultValue !== undefined ? f.defaultValue : "";
      }
    });
    setFormValues(next);
    setHayCambios(false);
  }, [isOpen, objetoEditando, fields]);

  // Detectar cambios para habilitar botón Guardar
  useEffect(() => {
    // comparar formValues con los valores iniciales calculados arriba
    const changed = fields.some((f) => {
      const init = initialValues[f.name];
      const cur = formValues[f.name];
      // comparación simple; puedes mejorar para arrays/objetos
      return JSON.stringify(init) !== JSON.stringify(cur);
    });
    setHayCambios(changed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formValues]);

  if (!isOpen) return null;

  const handleChange = (name, value) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Validaciones básicas por campo required
    for (const f of fields) {
      if (f.required) {
        const val = formValues[f.name];
        const empty =
          val === undefined ||
          val === null ||
          (typeof val === "string" && val.trim() === "") ||
          (Array.isArray(val) && val.length === 0);
        if (empty) {
          setErrorFormAbierto(true);
          setTextoErrorFormAbierto &&
            setTextoErrorFormAbierto(`Por favor complete el campo: ${f.label}`);
          return;
        }
      }
    }

    // permitir transformar antes de enviar

    // permitir transformar antes de enviar
    let payload = { ...formValues };
    if (idEditando) {
      payload.id = objetoEditando.id;
    }

    // convertir strings vacíos a null
    Object.keys(payload).forEach((key) => {
      if (payload[key] === "") payload[key] = null;
    });

    if (preSubmit) {
      const transformed = preSubmit(payload);
      console.log("entró");
      if (!transformed) return;
      payload = transformed;
    }

    // Llamar al onSubmit que viene del contexto (ej: agregarListaDB o actualizarObjetoDB)
    if (rpcName) {
      await onSubmit(payload, nombreTabla, rpcName);
    } else {
      await onSubmit(payload, nombreTabla);
    }
    // cerrar y limpiar
    onClose();
    setErrorFormAbierto(false);
    setTextoErrorFormAbierto && setTextoErrorFormAbierto("");
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2 className="modal-title">{title}</h2>

        {errorFormAbierto && (
          <p className="alert alert-danger" style={{ fontSize: "16px" }}>
            {textoErrorFormAbierto || "Por favor, complete todos los campos requeridos."}
          </p>
        )}

        <form className="modal-form" onSubmit={handleSubmit}>
          {fields.map((field) => (
            <div className="modal-field" key={field.name}>
              {/* Evitamos renderizar label doble si usa customRender */}
              {!field.customRender && (
                <label>
                  {field.label} {field.required && <span className="text-danger">*</span>}
                </label>
              )}

              {field.customRender ? (
                field.customRender({
                  value: formValues[field.name],
                  onChange: (val) => handleChange(field.name, val),
                })
              ) : field.type === "textarea" ? (
                <textarea
                  name={field.name}
                  value={formValues[field.name] ?? ""}
                  placeholder={field.placeholder || ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                />
              ) : field.type === "select" && field.multiple ? (
                <select
                  name={field.name}
                  multiple
                  value={formValues[field.name] ?? []}
                  onChange={(e) =>
                    handleChange(
                      field.name,
                      Array.from(e.target.selectedOptions, (opt) => opt.value)
                    )
                  }
                >
                  {(field.options || []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  name={field.name}
                  type={field.type || "text"}
                  value={formValues[field.name] ?? ""}
                  placeholder={field.placeholder || ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                />
              )}
            </div>
          ))}

          <div className="modal-actions">
            <button type="button" className="btn-discard" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={!hayCambios}>
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Form;

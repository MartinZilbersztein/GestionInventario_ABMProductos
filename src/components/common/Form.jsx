import React, { useEffect, useState } from "react";
import "./Form.css";

const Form = ({
  isOpen = false,
  onClose,
  title,
  fields = [],
  onSubmit,
  preSubmit,
  errorFormAbierto,
  setErrorFormAbierto,
  nombreTabla,
  objetoEditando,
  textoErrorFormAbierto,
  setTextoErrorFormAbierto,
  rpcName = null,

  // 👇 AÑADIR ESTO
  formValues,
  setFormValues,
}) => {
  // =====================================================
  // 🔥 Construir valores iniciales del formulario
  // =====================================================
  const buildInitial = () => {
    const initial = {};

    fields.forEach((f) => {
      let valor;

      // valor proveniente de objetoEditando
      if (
        objetoEditando &&
        objetoEditando[f.name] !== undefined &&
        objetoEditando[f.name] !== null
      ) {
        valor = objetoEditando[f.name];
      } else {
        // valor por defecto
        valor = f.defaultValue !== undefined ? f.defaultValue : "";
      }

      // 🔥 Si viene un array de objetos [{id, nombre}] → convertir a [id, id]
      if (Array.isArray(valor) && valor.length > 0 && typeof valor[0] === "object") {
        valor = valor.map((v) => Number(v.id));
      }

      initial[f.name] = valor;
    });

    return initial;
  };

  const [formValues, setFormValues] = useState(buildInitial());
  const [hayCambios, setHayCambios] = useState(false);
  const [idEditando, setIdEditando] = useState(null);

  // =====================================================
  // Cuando se abre el form o cambia el objeto a editar
  // =====================================================
  useEffect(() => {
    // Solo reconstruir si el form se abre O cambia el objeto a editar
    if (!isOpen) return;

    setIdEditando(
      objetoEditando
        ? objetoEditando.id ?? objetoEditando.id_tipoproducto ?? objetoEditando.id_elemento ?? null
        : null
    );

    // 🔥 Esto evita que un error required resetee todo
    setFormValues((prev) => {
      const nuevos = buildInitial();
      const esNuevoObjeto = JSON.stringify(nuevos) !== JSON.stringify(prev); // detectar cambio real

      return esNuevoObjeto ? nuevos : prev;
    });

    setHayCambios(false);
  }, [isOpen, objetoEditando]);

  // =====================================================
  // Detectar cambios reales en el form
  // =====================================================
  useEffect(() => {
    const changed = fields.some((f) => {
      let init =
        objetoEditando && objetoEditando[f.name] !== undefined && objetoEditando[f.name] !== null
          ? objetoEditando[f.name]
          : f.defaultValue !== undefined
          ? f.defaultValue
          : "";

      // normalizar también aquí para comparar correctamente
      if (Array.isArray(init) && init.length > 0 && typeof init[0] === "object") {
        init = init.map((v) => Number(v.id));
      }

      return JSON.stringify(init) !== JSON.stringify(formValues[f.name]);
    });

    setHayCambios(changed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formValues]);

  if (!isOpen) return null;

  // =====================================================
  // Manejadores
  // =====================================================
  const handleChange = (name, value) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validaciones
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

    let payload = { ...formValues };
    if (idEditando) payload.id = idEditando;

    // evitar enviar id:null
    if (payload.id === null) delete payload.id;

    // transformación previa
    if (preSubmit) {
      const transformed = preSubmit(payload);
      if (!transformed) return;
      payload = transformed;
    }

    // submit final
    if (rpcName) {
      await onSubmit(payload, nombreTabla, rpcName);
    } else {
      await onSubmit(payload, nombreTabla);
    }

    onClose();
    setErrorFormAbierto(false);
    setTextoErrorFormAbierto && setTextoErrorFormAbierto("");
  };

  // =====================================================
  // Render
  // =====================================================
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2 className="modal-title">{title}</h2>

        {errorFormAbierto && (
          <p className="alert alert-danger">
            {textoErrorFormAbierto || "Por favor, complete los campos."}
          </p>
        )}

        <form className="modal-form" onSubmit={handleSubmit}>
          {fields.map((field) => (
            <div className="modal-field" key={field.name}>
              {!field.customRender && (
                <label>
                  {field.label} {field.required && <span className="text-danger">*</span>}
                </label>
              )}

              {field.customRender ? (
                // 🔥 customRender recibe value ya normalizado
                field.customRender({
                  value: formValues[field.name],
                  onChange: (val) => handleChange(field.name, val),
                })
              ) : field.type === "textarea" ? (
                <textarea
                  name={field.name}
                  value={formValues[field.name] ?? ""}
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
              ) : field.type === "checkbox" ? (
                <label className="checkbox-label">
                  <input
                    name={field.name}
                    type="checkbox"
                    checked={!!formValues[field.name]}
                    onChange={(e) => handleChange(field.name, e.target.checked)}
                  />
                  <span style={{ marginLeft: "6px" }}>{field.label}</span>
                </label>
              ) : (
                <input
                  name={field.name}
                  type={field.type || "text"}
                  value={formValues[field.name] ?? ""}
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

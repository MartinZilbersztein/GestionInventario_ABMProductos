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
  botonTexto = "Guardar",
  rpcName = null,
  optional = false, // Si es true entonces no se verifica que los campos hayan cambiado, se puede usar para forms de editar
  final = false, // Si es el último de varios formularios que se muestran en serie
  extraRender = null,
  initialValues = {}, // Valores iniciales adicionales para formValues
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

    return { ...initial, ...initialValues };
  };

  const [formValues, setFormValues] = useState(buildInitial());
  const [hayCambios, setHayCambios] = useState(false);
  const [idEditando, setIdEditando] = useState(null);

  // =====================================================
  // Cuando se abre el form o cambia el objeto a editar
  // =====================================================
  useEffect(() => {
    if (!isOpen) {
      setFormValues(buildInitial());
      setHayCambios(false);
      setIdEditando(null);
      return;
    }

    setIdEditando(
      objetoEditando
        ? (objetoEditando.id ??
            objetoEditando.id_tipoproducto ??
            objetoEditando.id_elemento ??
            null)
        : null
    );

    // Esto evita que un required resetee todo si no era necesario
    setFormValues((prev) => {
      const nuevos = buildInitial();
      const esNuevoObjeto = JSON.stringify(nuevos) !== JSON.stringify(prev); // detectar cambio real
      return esNuevoObjeto ? nuevos : prev;
    });

    setHayCambios(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, objetoEditando]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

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

      // normalizar para comparar correctamente
      if (Array.isArray(init) && init.length > 0 && typeof init[0] === "object") {
        init = init.map((v) => Number(v.id));
      }

      return JSON.stringify(init) !== JSON.stringify(formValues[f.name]);
    });

    setHayCambios(changed || optional);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formValues]);

  // =====================================================
  // 🔥 Manejar lógica de "sinAtributos" (guarda/limpia/restaura)
  // - si hay un checkbox llamado "sinAtributos" y un campo "atributos"
  // - al marcar: guarda _atributosPrevios y limpia atributos
  // - al desmarcar: restaura atributos desde _atributosPrevios
  // =====================================================
  // =====================================================
  // 🔥 Lógica estable y segura para sinAtributos
  // =====================================================
  useEffect(() => {
    const tieneCheckbox = fields.some((f) => f.name === "sinAtributos");
    const tieneAtributos = fields.some((f) => f.name === "atributos");

    if (!tieneCheckbox || !tieneAtributos) return;

    const estaMarcado = !!formValues.sinAtributos;

    // 🔹 Caso: usuario MARCA el checkbox
    if (estaMarcado) {
      setFormValues((prev) => {
        // si ya estaban guardados, no tocar nada
        if (prev._atributosPrevios) {
          return { ...prev, atributos: [] };
        }

        return {
          ...prev,
          _atributosPrevios: Array.isArray(prev.atributos) ? [...prev.atributos] : [],
          atributos: [],
        };
      });
    }

    // 🔹 Caso: usuario DESMARCA el checkbox
    else {
      setFormValues((prev) => {
        if (!prev._atributosPrevios) return prev;

        return {
          ...prev,
          atributos: [...prev._atributosPrevios],
          _atributosPrevios: null,
        };
      });
    }
  }, [formValues.sinAtributos]);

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
    if (!optional) {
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
    }

    let payload = { ...formValues };
    if (idEditando) payload.old_id = idEditando;

    // evitar enviar campos internos temporales al backend
    delete payload._atributosPrevios;

    if (payload.id === null) delete payload.id;

    // transformación previa
    if (preSubmit) {
      const transformed = preSubmit(payload);
      if (!transformed) return;
      payload = transformed;
    }

    try {
      // submit final
      if (rpcName) {
        await onSubmit(payload, nombreTabla, rpcName);
      } else {
        await onSubmit(payload, nombreTabla);
      }
    } catch (e) {
      // Si el error es por una ID ya en uso, lo mostramos en el form
      if (e.message.includes("duplicate")) {
        setErrorFormAbierto(true);
        setTextoErrorFormAbierto &&
          setTextoErrorFormAbierto("Por favor use una ID que no esté en uso.");
        return;
      }

      throw e;
    }

    if (final) onClose();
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
              {!field.customRender && !field.noLabel && (
                <label>
                  {field.label}{" "}
                  {field.required && !optional && <span className="text-danger">*</span>}
                </label>
              )}

              {field.customRender ? (
                <div style={{ padding: "6px 0" }}>
                  {field.customRender({
                    value:
                      formValues[field.name] !== undefined
                        ? formValues[field.name]
                        : field.defaultValue,
                    onChange: (val) => handleChange(field.name, val),
                    allValues: formValues,
                  })}
                </div>
              ) : field.type === "textarea" ? (
                <textarea
                  name={field.name}
                  value={formValues[field.name] ?? ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                />
              ) : field.type === "select" && field.multiple ? (
                <select
                  className="select-multiple"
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
                <label
                  className="checkbox-label"
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <input
                    type="checkbox"
                    name={field.name}
                    checked={!!formValues[field.name]}
                    onChange={(e) => handleChange(field.name, e.target.checked)}
                  />
                  <span>{field.label}</span>
                </label>
              ) : (
                <input
                  name={field.name}
                  type={field.type || "text"}
                  placeholder={field.placeholder || ""}
                  value={formValues[field.name] ?? ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  {...(field.type === "number" && { min: "0", step: ".01" })}
                />
              )}
            </div>
          ))}

          {extraRender && extraRender({ formValues, handleChange })}

          <div className="modal-actions">
            <button type="button" className="btn-discard" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={!hayCambios && !optional}>
              {botonTexto}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Form;

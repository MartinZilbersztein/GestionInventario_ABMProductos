import { useState } from "react";
import "../common/Form.css";

const Form = ({
  isOpen = false,
  onClose,
  title,
  fields,
  onSubmit,
  errorFormAbierto,
  setErrorFormAbierto,
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target).entries());
    const { nombre, contacto, localidad, persona_contacto } = formData;
    console.log(nombre);
    if (!nombre || !contacto || !localidad || !persona_contacto) {
      setErrorFormAbierto(true);
      return;
    }
    onClose();
    onSubmit(formData);
    setErrorFormAbierto(false);
  };

  if (!isOpen) return null;
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2 className="modal-title">{title}</h2>
        {errorFormAbierto && (
          <p className="alert alert-danger" style={{ fontSize: "16px" }}>
            Por favor, complete todos los campos requeridos.
          </p>
        )}
        <form className="modal-form" onSubmit={(e) => handleSubmit(e)}>
          {fields.map((field) => (
            <div className="modal-field" key={field.name}>
              <label>
                {field.label} {field.required && <span className="text-danger">*</span>}
              </label>
              <input
                name={field.name}
                type={field.type || "text"}
                placeholder={field.placeholder || ""}
                onChange={(e) => handleChange(field.name, e.target.value)}
                defaultValue={field.defaultValue || ""}
              />
            </div>
          ))}

          <div className="modal-actions">
            <button type="button" className="btn-discard" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-add">
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Form;

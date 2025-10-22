import React, { useEffect, useState } from "react";
import "../common/Form.css";

const Form = ({ isOpen = false, onClose, title, fields, onSubmit }) => {
  const [formData, setFormData] = useState({});

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onClose();
    onSubmit(formData);
  };
  useEffect(() => {
    console.log(isOpen);
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2 className="modal-title">{title}</h2>

        <form className="modal-form" onSubmit={handleSubmit}>
          {fields.map((field) => (
            <div className="modal-field" key={field.name}>
              <label>{field.label}</label>
              <input
                type={field.type || "text"}
                placeholder={field.placeholder || ""}
                value={formData[field.name] || ""}
                onChange={(e) => handleChange(field.name, e.target.value)}
                required={field.required}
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

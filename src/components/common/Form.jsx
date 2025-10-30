import { useState, useEffect } from "react";
import "../common/Form.css";

const Form = ({
  isOpen = false,
  onClose,
  title,
  fields,
  onSubmit,
  errorFormAbierto,
  setErrorFormAbierto,
  nombreTabla,
  modoEdicion,
  objetoEditando,
}) => {
  const [hayCambios, setHayCambios] = useState(false);
  const [formData, setFormData] = useState({});
  const [valoresIniciales, setValoresIniciales] = useState({});

  useEffect(() => {
    if (isOpen) {
      const iniciales = {};
      fields.forEach((field) => {
        iniciales[field.name] = objetoEditando?.[field.name] || field.defaultValue || "";
      });
      setValoresIniciales(iniciales);
      setFormData(iniciales);
      setHayCambios(false);
    }
  }, [isOpen, fields, objetoEditando]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nuevosDatos = { ...formData, [name]: value };
    setFormData(nuevosDatos);

    const distinto = Object.keys(nuevosDatos).some(
      (key) => nuevosDatos[key] !== valoresIniciales[key]
    );
    setHayCambios(distinto);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const datos = Object.fromEntries(new FormData(e.target).entries());

    // Validar solo campos requeridos
    const camposRequeridos = fields.filter((f) => f.required);
    const hayError = camposRequeridos.some((f) => {
      const valor = datos[f.name];
      return valor === undefined || valor === null || valor.toString().trim() === "";
    });

    if (hayError) {
      setErrorFormAbierto(true);
      return;
    }

    // Enviar datos
    onSubmit(datos, nombreTabla);
    onClose();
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

        <form className="modal-form" onSubmit={handleSubmit} onChange={handleChange}>
          {fields.map((field) => (
            <div className="modal-field" key={field.name}>
              <label>
                {field.label} {field.required && <span className="text-danger">*</span>}
              </label>
              <input
                name={field.name}
                type={field.type || "text"}
                placeholder={field.placeholder || ""}
                defaultValue={field.defaultValue || ""}
              />
            </div>
          ))}
          {modoEdicion && <input type="hidden" name="id" value={objetoEditando?.id || ""} />}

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

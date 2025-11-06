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
  textoErrorFormAbierto,
  nombreTabla,
  modoEdicion,
  objetoEditando,
  preSubmit
}) => {
  const [hayCambios, setHayCambios] = useState(false);
  const [formData, setFormData] = useState({});
  const [valoresIniciales, setValoresIniciales] = useState({});
  const [formValues, setFormValues] = useState(() =>
  Object.fromEntries(fields.map((f) => [f.name, f.defaultValue || ""]))
);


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
    const objeto = preSubmit ? preSubmit(datos) : datos;
    if (!objeto) {
      setErrorFormAbierto(true); 
      return;
    };
    // Validar solo campos requeridos
    const camposRequeridos = fields.filter((f) => f.required);
    const hayError = camposRequeridos.some((f) => {
      const valor = objeto[f.name];
      return valor === undefined || valor === null || valor.toString().trim() === "";
    });

    if (hayError) {
      setErrorFormAbierto(true);
      return;
    }
    else{
    if (objetoEditando && objetoEditando.id) objeto.id = objetoEditando.id;
    onSubmit(objeto, nombreTabla);
    onClose();
    setErrorFormAbierto(false);
    }
    // Enviar datos
 };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2 className="modal-title">{title}</h2>

        {errorFormAbierto && (
          <p className="alert alert-danger" style={{ fontSize: "16px" }}>
          {textoErrorFormAbierto}
          </p>
        )}

        <form className="modal-form" onSubmit={handleSubmit} onChange={handleChange}>
          {fields.map((field) => (
  <div key={field.name} className="form-field">
    <label>{field.label}</label>

    {field.customRender ? (
      // 🔹 Si el campo tiene un render personalizado
      field.customRender({
        value: formValues[field.name],
        onChange: (newValue) =>
          setFormValues((prev) => ({ ...prev, [field.name]: newValue })),
      })
    ) : (
      // 🔹 Si es un input normal
      <input
        type={field.type || "text"}
        name={field.name}
        required={field.required}
        defaultValue={field.defaultValue}
        onChange={(e) =>
          setFormValues((prev) => ({ ...prev, [field.name]: e.target.value }))
        }
      />
    )}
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

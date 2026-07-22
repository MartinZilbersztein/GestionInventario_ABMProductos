import { useState } from "react";
import "./CondicionesModal.css";

const CondicionesModal = ({ isOpen, onClose, onSubmit }) => {
  const [condicionesPago, setCondicionesPago] = useState("");
  const [condicionesEntrega, setCondicionesEntrega] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      condicionesPago,
      condicionesEntrega,
    });
    setCondicionesPago("");
    setCondicionesEntrega("");
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Condiciones del Presupuesto</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="condicionesPago">Condiciones de Pago</label>
            <textarea
              id="condicionesPago"
              value={condicionesPago}
              onChange={(e) => setCondicionesPago(e.target.value)}
              placeholder="Ej: 50% adelanto, 50% a la entrega"
              rows={4}
            />
          </div>

          <div className="form-group">
            <label htmlFor="condicionesEntrega">Condiciones de Entrega</label>
            <textarea
              id="condicionesEntrega"
              value={condicionesEntrega}
              onChange={(e) => setCondicionesEntrega(e.target.value)}
              placeholder="Ej: 15 días hábiles desde confirmación"
              rows={4}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              Generar PDF
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CondicionesModal;

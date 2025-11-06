import { useState, useRef } from "react";
import "../common/MultiSelectAtributos.css";

export default function MultiSelectAtributos({ opciones, value = [], onChange }) {
  const [inputValue, setInputValue] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef();

  const handleSelect = (opcion) => {
    if (!value.includes(opcion)) {
      onChange([...value, opcion]);
      setInputValue("");
    }
  };

  const handleRemove = (opcion) => {
    onChange(value.filter((v) => v !== opcion));
  };

  const opcionesFiltradas = opciones.filter(
    (op) =>
      op.toLowerCase().includes(inputValue.toLowerCase()) &&
      !value.includes(op)
  );

  return (
    <div
      className={`multiselect-container ${focused ? "focused" : ""}`}
      onClick={() => inputRef.current?.focus()}
    >
      <div className="selected-items">
        {value.map((val) => (
          <span key={val} className="tag">
            {val}
            <button
              type="button"
              className="remove-btn"
              onClick={() => handleRemove(val)}
            >
              ×
            </button>
          </span>
        ))}

        <input
          ref={inputRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          placeholder={value.length ? "" : "Seleccioná atributos..."}
        />
      </div>

      {focused && opcionesFiltradas.length > 0 && (
        <ul className="dropdown">
          {opcionesFiltradas.map((op) => (
            <li key={op} onClick={() => handleSelect(op)}>
              {op}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

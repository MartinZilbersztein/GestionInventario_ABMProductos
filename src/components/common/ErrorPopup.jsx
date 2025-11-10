import React, { useEffect } from "react";
import "../../components/common/ErrorPopup.css";

const ErrorPopup = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(), 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!message) return null;

  return (
    <div className="error-popup">
      <div className="error-popup-content">
        <p>{message}</p>
        <button onClick={onClose} className="error-popup-close">
          ✕
        </button>
      </div>
    </div>
  );
};

export default ErrorPopup;

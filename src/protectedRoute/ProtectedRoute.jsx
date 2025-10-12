import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  return usuario ? children : <Navigate to="/login" />;
};

export default ProtectedRoute;
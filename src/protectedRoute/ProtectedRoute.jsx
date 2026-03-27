import { Navigate } from "react-router-dom";
import Cookies from "universal-cookie";
import { supabase } from "../database/supabase";
import { useEffect, useState } from "react";

const ProtectedRoute = ({ children }) => {
  const cookies = new Cookies();
  const SID = cookies.get("SID");
  const [auth, setAuth] = useState(0);

  useEffect(() => {
    if (auth !== 0) return;

    async function obtener_usuario() {
      const { data, error } = await supabase.rpc("obtener_usuario_por_sid", {
        p_sid: SID,
      });

      if (data && data.length !== 0) {
        setAuth(1);
      } else {
        cookies.remove("SID");
        setAuth(2);
      }
    }

    obtener_usuario();
  }, []);

  if (auth === 0) return <div>Cargando...</div>;
  if (auth === 1) return children;
  if (auth === 2) return <Navigate to="/login" replace />;
};

export default ProtectedRoute;
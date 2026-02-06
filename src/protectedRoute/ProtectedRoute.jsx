import { Navigate } from "react-router-dom";
import Cookies from "universal-cookie";
import { supabase } from "../database/supabase";
import { useEffect, useState } from "react";

const ProtectedRoute = ({ children }) => {
  const cookies = new Cookies();
  const SID = cookies.get("SID");
  const [auth, setAuth] = useState(0); // 0: sin verificar, 1: autenticado, 2: no autenticado

  useEffect(() => {
    if(auth != 0) return;
    async function obtener_usuario(){
      const { data, error } = await supabase.rpc("obtener_usuario_por_sid", {
          p_sid: SID,
      })

      console.log(data)
      console.log(error)

      if(data.length != 0){
        setAuth(1);
      } else if(error || data.length == 0){
        cookies.remove("SID");
        setAuth(2);
      }
    }

    obtener_usuario();
  }, []);


  if(auth == 1) return children;
  else if(auth == 2) return <Navigate to="/login"/>
};

export default ProtectedRoute;
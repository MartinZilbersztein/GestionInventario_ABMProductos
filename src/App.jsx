import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/login/Login";
import Index from "./pages/index/Index";
import ProtectedRoute from "./protectedRoute/ProtectedRoute";
import Clientes from "./pages/clientes/Clientes";
import Users from "./pages/users/Users";
import Productos from "./pages/productos/Productos";
import Categorias from "./pages/categorias/Categorias";
import Opcionales from "./pages/opcionales/Opcionales";
import Atributos from "./pages/atributos/Atributos";
import Presupuestos from "./pages/presupuestos/Presupuestos";
import VerPresupuesto from "./pages/verPresupuesto/VerPresupuesto";
import Logout from "./pages/Logout";
import { DBProvider } from "./contexts/DBContext";
import Ajustes from "./pages/ajustes/ajustes";
import { ThemeProvider } from "./contexts/ThemeContext";

const App = () => {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/logout" element={<Logout />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DBProvider>
              <Index />
</DBProvider>
            </ProtectedRoute>
          }
        />

        <Route
          path="/ajustes"
          element={
            <ProtectedRoute>
              <Ajustes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/presupuestos"
          element={
            <ProtectedRoute>
              <DBProvider>
                <Presupuestos />
              </DBProvider>
            </ProtectedRoute>
          }
        />

        <Route
          path="/presupuestos/:id"
          element={
            <ProtectedRoute>
              <DBProvider>
                <VerPresupuesto />
              </DBProvider>
            </ProtectedRoute>
          }
        />

        <Route
          path="/clientes"
          element={
            <ProtectedRoute>
              <DBProvider>
                <Clientes />
              </DBProvider>
            </ProtectedRoute>
          }
        />

        <Route
          path="/productos"
          element={
            <ProtectedRoute>
              <DBProvider>
                <Productos />
              </DBProvider>
            </ProtectedRoute>
          }
        />

        <Route
          path="/categorias"
          element={
            <ProtectedRoute>
              <DBProvider>
                <Categorias />
              </DBProvider>
            </ProtectedRoute>
          }
        />

        <Route
          path="/opcionales"
          element={
            <ProtectedRoute>
              <DBProvider>
                <Opcionales />
              </DBProvider>
            </ProtectedRoute>
          }
        />

        <Route
          path="/atributos"
          element={
            <ProtectedRoute>
              <DBProvider>
                <Atributos />
              </DBProvider>
            </ProtectedRoute>
          }
        />

        <Route
          path="/usuarios"
          element={
            <ProtectedRoute>
              <DBProvider>
                <Users />
              </DBProvider>
            </ProtectedRoute>
          }
        />

        <Route
          path="/plantilla"
          element={<ProtectedRoute></ProtectedRoute>}
        />

        {/* 🔴 SIEMPRE AL FINAL */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </ThemeProvider>
  );
};

export default App;
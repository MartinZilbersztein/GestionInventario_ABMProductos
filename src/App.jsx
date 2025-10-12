import React from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/login/Login'
import Index from './pages/index/Index'
import ProtectedRoute from './protectedRoute/ProtectedRoute'


const App = () => {
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  return (
      <Routes>
        <Route path="*" element={<Navigate to="/" />} />
        <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
        <Route path="/login" element={usuario ? <Navigate to="/" /> : <Login />} />
      </Routes>
  )
}


export default App;
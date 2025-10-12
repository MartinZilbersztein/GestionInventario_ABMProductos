import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import Login from './pages/login/Login'
import { Index } from './pages/index/Index'

const App = () => {
  return (
      <Routes>
        <Route index element={<Index replace />} />
        <Route path="/login" element={<Login />} />
      </Routes>
  )
}


export default App;
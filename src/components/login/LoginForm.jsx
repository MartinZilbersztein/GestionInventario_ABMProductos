import React from 'react';
import './LoginForm.css';
import logochiquito from '../../images/logochiquito.png';
import { supabase } from '../../database/supabase.js';
import { useState } from 'react';
import { Navigate } from 'react-router';
import { useNavigate } from 'react-router-dom';

const LoginForm = () => {
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const iniciarSesion = async (e) => {
        e.preventDefault();
        setError("");
        const nombre = e.target.nombre.value;
        const contrasena = e.target.contrasena.value;

        const nombreEncoded = encodeURIComponent(nombre.trim());
        const contrasenaEncoded = encodeURIComponent(contrasena.trim());

        const url = `https://dmnktrphekovvebeblwb.supabase.co/rest/v1/Usuarios?select=*&nombre=eq.${nombreEncoded}&contrasena=eq.${contrasenaEncoded}`;

        try {
            const response = await fetch(url, {
                method: "GET",
                headers: {
                    "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRtbmt0cnBoZWtvdnZlYmVibHdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4ODE1MjYsImV4cCI6MjA3NTQ1NzUyNn0.fjGLe_pyBIBWquyk7iHQqBzTqRWdhaM80eAFb8vaQ8Q",
                    "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRtbmt0cnBoZWtvdnZlYmVibHdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4ODE1MjYsImV4cCI6MjA3NTQ1NzUyNn0.fjGLe_pyBIBWquyk7iHQqBzTqRWdhaM80eAFb8vaQ8Q",
                    "Content-Type": "application/json"
                }
            });
            const data = await response.json();

            if (!data || data.length === 0) {
                setError("Error: usuario o contraseña incorrectos");
                return;
            }

            console.log("Usuario encontrado:", data);
            localStorage.setItem('usuario', JSON.stringify(data[0]));
            navigate('/'); // redirige al inicio
            
                
        } catch (error) {
            setError("Error al consultar Supabase");
            console.error("Error al consultar Supabase:", error);
        }
    };

    return (
        <form className="login-form" onSubmit={iniciarSesion}>
            <div className="login-form-logo">
                <img
                    src={logochiquito}
                    alt="Logo pequeño"
                    className="login-chiquito-img"
                />
            </div>
            <h2 className="login-form-title">¡Te damos la bienvenida!</h2>
            <p className="login-form-sub">Iniciá sesión para continuar</p>
            {error && (
                <div className="alert alert-danger text-center py-2 mb-3" role="alert">
                    Usuario o contraseña incorrectos
                </div>
            )}

            <label className="login-form-label" htmlFor="nombre">Nombre</label>
            <input
                className="login-form-input"
                name="nombre"
                id="nombre"
                type="text"
                placeholder="Ingrese su nombre"
                autoComplete="username"
            />

            <label className="login-form-label" htmlFor="contrasena">Contraseña</label>
            <input
                className="login-form-input"
                name="contrasena"
                id="contrasena"
                type="password"
                placeholder="Ingrese su contraseña  "
                autoComplete="current-password"
            />

            <button className="login-form-button" type="submit">Iniciar sesión</button>
        </form>
    );
}

export default LoginForm;

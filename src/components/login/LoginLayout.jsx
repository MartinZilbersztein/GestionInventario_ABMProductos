import React from 'react';
import './LoginLayout.css';
import LoginForm from './LoginForm';
import elgaMetalesImg from '../../images/elgametales.png'

const LoginLayout = () => (
  <div className="login-layout">
    <div className="login-layout-left">
      <img
        src={elgaMetalesImg}
        alt="Elga Metales Logo"
        className="login-elga-img"
      />
    </div>
    <div className="login-layout-right">
      <LoginForm />
    </div>
  </div>
);

export default LoginLayout;
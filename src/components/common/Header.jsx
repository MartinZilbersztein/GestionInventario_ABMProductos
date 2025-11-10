import React from "react";
import "../../components/common/Header.css";
import avatar from "../../images/logochiquito.png";

const Header = ({ title }) => (
  <header className="app-header">
    <div className="header-left">
      <h1 className="header-title">{title}</h1>
    </div>
    <div className="header-right">
      <img src={avatar} alt="avatar" className="header-avatar" />
    </div>
  </header>
);

export default Header;

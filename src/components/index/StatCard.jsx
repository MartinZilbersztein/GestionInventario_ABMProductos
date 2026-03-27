import React, { useContext, useEffect, useState } from 'react';
import { useDB } from "../../contexts/DBContext";
import './StatCard.css';
import { menu} from '../../assets/menu.jsx';


const StatCard = ({ icon, tabla, title, color = '#3b82f6' }) => {
  return (
    <div className="stat-card" style={{background: color}}>
      <div className="stat-left">
        <div className="stat-icon"><img src={icon}/></div>
      </div>
      <div className="stat-right">
        <div className="stat-title">{title}</div>
      </div>
    </div>
  );
};

export default StatCard;

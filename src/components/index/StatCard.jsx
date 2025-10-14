import React from 'react';
import './StatCard.css';

const StatCard = ({ icon, title, value, color = '#3b82f6' }) => {
  return (
    <div className="stat-card" style={{background: color}}>
      <div className="stat-left">
        <div className="stat-icon"><img src={icon}/></div>
      </div>
      <div className="stat-right">
        <div className="stat-title">{title}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  );
};

export default StatCard;

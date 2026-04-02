import React from 'react';
const Badge = ({ text, type }) => (
  <span className={`badge ${type}`}>{text}</span>
);
export default Badge;
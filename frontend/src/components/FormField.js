import React from 'react';
const FormField = ({ label, type, value, onChange, options }) => {
  if (type === 'select') {
    return (
      <div>
        <label>{label}</label>
        <select value={value} onChange={onChange}>
          {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      </div>
    );
  }
  return (
    <div>
      <label>{label}</label>
      <input type={type} value={value} onChange={onChange} />
    </div>
  );
};
const SubmitBtn = ({ text }) => <button type="submit">{text}</button>;
export { FormField, SubmitBtn };
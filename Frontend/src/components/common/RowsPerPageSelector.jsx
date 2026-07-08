import React from 'react';

const RowsPerPageSelector = ({ value, options = [10, 20, 30, 40, 50], onChange }) => {
  return (
    <div className="rows-per-page-selector" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
      <span>Rows per page:</span>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
};

export default RowsPerPageSelector;

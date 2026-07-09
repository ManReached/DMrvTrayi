import React from 'react';
import RowsPerPageSelector from './RowsPerPageSelector';

const TablePagination = ({ page, pageSize, totalRecords, onPageChange, onPageSizeChange }) => {
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const startRange = Math.min((page - 1) * pageSize + 1, totalRecords);
  const endRange = Math.min(page * pageSize, totalRecords);

  return (
    <div className="table-pagination" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div className="pagination-left" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <RowsPerPageSelector value={pageSize} onChange={onPageSizeChange} />
        <div className="range-display">
          {totalRecords > 0 ? `${startRange}-${endRange} of ${totalRecords}` : '0-0 of 0'}
        </div>
      </div>
      <div className="pagination-right">
        <button onClick={() => onPageChange(1)} disabled={page === 1}>&lt;&lt;</button>
        <button onClick={() => onPageChange(page - 1)} disabled={page === 1}>&lt;</button>
        <span>Page {page} of {totalPages}</span>
        <button onClick={() => onPageChange(page + 1)} disabled={page === totalPages || totalRecords === 0}>&gt;</button>
        <button onClick={() => onPageChange(totalPages)} disabled={page === totalPages || totalRecords === 0}>&gt;&gt;</button>
      </div>
    </div>
  );
};

export default TablePagination;

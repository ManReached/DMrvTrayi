import { useState, useCallback } from 'react';

export const usePagination = (initialPageSize = 10, moduleKey = '') => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(() => {
    if (moduleKey) {
      const stored = localStorage.getItem(`${moduleKey}_page_size`);
      if (stored) return Number(stored);
    }
    return initialPageSize;
  });
  const [totalRecords, setTotalRecords] = useState(0);

  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((newSize) => {
    setPageSizeState(newSize);
    setPage(1);
    if (moduleKey) {
      localStorage.setItem(`${moduleKey}_page_size`, String(newSize));
    }
  }, [moduleKey]);

  const resetPagination = useCallback(() => {
    setPage(1);
  }, []);

  return {
    page,
    pageSize,
    totalRecords,
    setTotalRecords,
    handlePageChange,
    handlePageSizeChange,
    resetPagination,
  };
};

export default usePagination;

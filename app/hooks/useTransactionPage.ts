import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

interface UseTransactionPageOptions {
  endpoint: string;
  itemsPerPage?: number;
  initialFilterType?: 'monthly' | 'all';
  dataKey: string;
  additionalDeps?: any[];
  extraQueryParams?: string;
}

export function useTransactionPage<T>({
  endpoint,
  itemsPerPage = 10,
  initialFilterType = 'monthly',
  dataKey,
  additionalDeps = [],
  extraQueryParams = ''
}: UseTransactionPageOptions) {
  const [items, setItems] = useState<T[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [periodTotal, setPeriodTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [filterType, setFilterType] = useState<'monthly' | 'all'>(initialFilterType);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  // Typing must not fire a request per keystroke, and it must not leave the
  // user on page 4 of a result set that no longer has four pages.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedMonth, selectedYear, filterType, extraQueryParams, debouncedSearch, ...additionalDeps]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      let url = `${endpoint}?page=${currentPage}&limit=${itemsPerPage}`;
      
      if (filterType === 'monthly') {
        const startDate = new Date(selectedYear, selectedMonth - 1, 1).toISOString();
        const endDate = new Date(selectedYear, selectedMonth, 0, 23, 59, 59).toISOString();
        url += `&startDate=${startDate}&endDate=${endDate}`;
      }

      if (extraQueryParams) {
        url += extraQueryParams.startsWith('&') ? extraQueryParams : `&${extraQueryParams}`;
      }

      if (debouncedSearch) {
        url += `&search=${encodeURIComponent(debouncedSearch)}`;
      }

      const response = await api.get(url);
      setItems(response.data[dataKey] || []);
      setTotalPages(response.data.totalPages);
      setTotalCount(response.data.total);
      setPeriodTotal(response.data.periodTotal ?? 0);
    } catch (error) {
      console.error(`Failed to fetch data from ${endpoint}:`, error);
    } finally {
      setLoading(false);
    }
  }, [endpoint, dataKey, currentPage, itemsPerPage, selectedMonth, selectedYear, filterType, extraQueryParams, debouncedSearch, ...additionalDeps]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDeleteClick = useCallback((id: string) => {
    setItemToDelete(id);
    setShowDeleteModal(true);
  }, []);

  return {
    items,
    setItems,
    totalPages,
    totalCount,
    periodTotal,
    loading,
    setLoading,
    currentPage,
    setCurrentPage,
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    filterType,
    setFilterType,
    search,
    setSearch,
    debouncedSearch,
    showModal,
    setShowModal,
    showDeleteModal,
    setShowDeleteModal,
    itemToDelete,
    setItemToDelete,
    fetchData,
    handleDeleteClick
  };
}

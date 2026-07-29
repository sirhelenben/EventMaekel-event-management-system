import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getCategories } from '../api/categories';

function EventFilters({ onFilter }) {
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  // Convert a simple human choice into real dateFrom/dateTo values —
  // same date-range logic our AI search already does, just triggered by a dropdown here.
  const resolveDateRange = (choice) => {
    const today = new Date();
    const toISO = (d) => d.toISOString().slice(0, 10);

    if (choice === 'today') return { dateFrom: toISO(today), dateTo: toISO(today) };
    if (choice === 'week') {
      const end = new Date(today);
      end.setDate(end.getDate() + 7);
      return { dateFrom: toISO(today), dateTo: toISO(end) };
    }
    if (choice === 'month') {
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return { dateFrom: toISO(today), dateTo: toISO(end) };
    }
    return {};
  };

  const applyFilters = (overrides = {}) => {
    const current = {
      category: overrides.category !== undefined ? overrides.category : category,
      dateRange: overrides.dateRange !== undefined ? overrides.dateRange : dateRange,
      location: overrides.location !== undefined ? overrides.location : location,
    };
    const dates = resolveDateRange(current.dateRange);
    onFilter({
      category: current.category || undefined,
      location: current.location || undefined,
      ...dates,
    });
  };

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    applyFilters({ category: e.target.value });
  };
  const handleDateChange = (e) => {
    setDateRange(e.target.value);
    applyFilters({ dateRange: e.target.value });
  };
  const handleLocationChange = (e) => {
    setLocation(e.target.value);
  };
  const handleLocationSubmit = (e) => {
    e.preventDefault();
    applyFilters();
  };

  const clearAll = () => {
    setCategory('');
    setDateRange('');
    setLocation('');
    onFilter({});
  };

  const hasActiveFilters = category || dateRange || location;

  return (
    <div className="flex flex-wrap items-center justify-end gap-2 mb-6">
      <select
        value={category}
        onChange={handleCategoryChange}
        className="border border-gray-200 dark:border-gray-700 dark:bg-[#211F2D] dark:text-paper rounded-lg px-3 py-2 text-sm"
      >
        <option value="">{t('filters.allCategories')}</option>
        {categories.map((cat) => (
          <option key={cat._id} value={cat._id}>{cat.name}</option>
        ))}
      </select>

      <select
        value={dateRange}
        onChange={handleDateChange}
        className="border border-gray-200 dark:border-gray-700 dark:bg-[#211F2D] dark:text-paper rounded-lg px-3 py-2 text-sm"
      >
        <option value="">{t('filters.anyTime')}</option>
        <option value="today">{t('filters.today')}</option>
        <option value="week">{t('filters.thisWeek')}</option>
        <option value="month">{t('filters.thisMonth')}</option>
      </select>

      <form onSubmit={handleLocationSubmit} className="flex">
        <input
          type="text"
          value={location}
          onChange={handleLocationChange}
          placeholder={t('filters.locationPlaceholder')}
          className="border border-gray-200 dark:border-gray-700 dark:bg-[#211F2D] dark:text-paper rounded-lg px-3 py-2 text-sm w-40"
        />
      </form>

      {hasActiveFilters && (
        <button onClick={clearAll} className="text-ink-70 dark:text-gray-400 text-sm underline">
          {t('common.cancel')}
        </button>
      )}
    </div>
  );
}

export default EventFilters;
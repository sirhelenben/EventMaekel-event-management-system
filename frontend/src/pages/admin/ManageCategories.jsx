import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getCategories, createCategory, deleteCategory } from '../../api/categories';

function ManageCategories() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [nameAm, setNameAm] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createCategory({ name, nameAm, description });
      setName('');
      setNameAm('');
      setDescription('');
      loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create category.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await deleteCategory(id);
      loadCategories();
    } catch (err) {
      setError('Failed to delete — it may still be used by existing events.');
    }
  };

  if (loading) return <p className="text-ink-70 dark:text-gray-400 text-base">{t('common.loading')}</p>;

  return (
    <div>
      <h1 className="font-display text-2xl text-ink dark:text-paper mb-6">{t('admin.manageCategories')}</h1>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#211F2D] rounded-xl p-5 mb-6 flex flex-col sm:flex-row gap-3 sm:items-end flex-wrap">
        <div className="flex-1 min-w-[140px]">
          <label className="text-ink-70 dark:text-gray-400 text-sm mb-1 block">{t('admin.categoryName')} (EN)</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 text-base" required />
        </div>
        <div className="flex-1 min-w-[140px]">
          <label className="text-ink-70 dark:text-gray-400 text-sm mb-1 block">{t('admin.categoryName')} (አማርኛ)</label>
          <input value={nameAm} onChange={(e) => setNameAm(e.target.value)} className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 text-base" />
        </div>
        <div className="flex-1 min-w-[140px]">
          <label className="text-ink-70 dark:text-gray-400 text-sm mb-1 block">{t('admin.categoryDescription')}</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 text-base" />
        </div>
        <button type="submit" className="bg-coral text-[#4A1B0C] text-base font-medium px-5 py-3 rounded-lg">
          {t('admin.add')}
        </button>
      </form>

      {error && <p className="text-red-500 text-base mb-3">{error}</p>}

      <div className="bg-white dark:bg-[#211F2D] rounded-lg overflow-hidden">
        {categories.map((cat) => (
          <div key={cat._id} className="flex items-center justify-between px-4 py-3 border-b border-gray-50 dark:border-gray-800">
            <div>
              <span className="text-ink dark:text-paper text-base font-medium">
                {cat.name}{cat.nameAm ? ` / ${cat.nameAm}` : ''}
              </span>
              <span className="text-ink-70 dark:text-gray-400 text-sm ml-2">{cat.description}</span>
            </div>
            <button onClick={() => handleDelete(cat._id)} className="text-red-500 text-sm font-medium">
              {t('admin.delete')}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ManageCategories;
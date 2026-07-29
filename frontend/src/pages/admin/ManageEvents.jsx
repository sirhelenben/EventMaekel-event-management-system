import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getEvents } from '../../api/events';
import {
  createEvent, updateEvent, deleteEvent,
  getPendingEvents, updateApprovalStatus,
} from '../../api/adminEvents';
import { getCategories } from '../../api/categories';

const emptyForm = {
  name: '', description: '', category: '', venue: '', date: '', time: '',
  ticketPrice: '', totalSeats: '',
};

function ManageEvents() {
  const { t } = useTranslation();
  const [view, setView] = useState('approved');
  const [events, setEvents] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [eventsData, categoriesData, pendingData] = await Promise.all([
        getEvents(),
        getCategories(),
        getPendingEvents(),
      ]);

      const now = new Date();
      const sortedApproved = [...eventsData].sort((a, b) => {
        const aFeatured = a.isFeatured && a.featuredUntil && new Date(a.featuredUntil) > now;
        const bFeatured = b.isFeatured && b.featuredUntil && new Date(b.featuredUntil) > now;
        if (aFeatured && !bFeatured) return -1;
        if (!aFeatured && bFeatured) return 1;
        return 0;
      });

      setCategories(categoriesData);
      setPendingCount(pendingData.length);
      setEvents(view === 'pending' ? pendingData : sortedApproved);
    } catch (err) {
      setError('Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [view]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openCreateForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (event) => {
    setForm({
      name: event.name,
      description: event.description,
      category: event.category?._id || '',
      venue: event.venue,
      date: event.date.slice(0, 10),
      time: event.time,
      ticketPrice: event.ticketPrice,
      totalSeats: event.totalSeats,
    });
    setEditingId(event._id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) await updateEvent(editingId, form);
      else await createEvent(form);
      setShowForm(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save event.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this event? This cannot be undone.')) return;
    try {
      await deleteEvent(id);
      loadData();
    } catch (err) {
      setError('Failed to delete event.');
    }
  };

  const handleApproval = async (id, approvalStatus) => {
    try {
      await updateApprovalStatus(id, approvalStatus);
      loadData();
    } catch (err) {
      setError('Failed to update approval status.');
    }
  };

  if (loading) return <p className="text-ink-70 dark:text-gray-400 text-base">{t('common.loading')}</p>;

  const inputClass = "border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 text-base";

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="font-display text-2xl text-ink dark:text-paper">{t('admin.manageEvents')}</h1>
          <div className="flex bg-white dark:bg-[#211F2D] rounded-lg p-1">
            <button
              onClick={() => setView('approved')}
              className={`text-sm font-medium px-3 py-2 rounded-md ${
                view === 'approved' ? 'bg-ink dark:bg-[#0D0C14] text-white' : 'text-ink-70 dark:text-gray-400'
              }`}
            >
              {t('admin.liveEvents')}
            </button>
            <button
              onClick={() => setView('pending')}
              className={`text-sm font-medium px-3 py-2 rounded-md relative ${
                view === 'pending' ? 'bg-ink dark:bg-[#0D0C14] text-white' : 'text-ink-70 dark:text-gray-400'
              }`}
            >
              {t('admin.pendingApproval')}
              {pendingCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-coral text-[#4A1B0C] text-[10px] font-medium w-5 h-5 rounded-full flex items-center justify-center">
                  {pendingCount}
                </span>
              )}
            </button>
          </div>
        </div>
        {view === 'approved' && (
          <button
            onClick={openCreateForm}
            className="bg-coral text-[#4A1B0C] text-base font-medium px-5 py-3 rounded-lg"
          >
            {t('admin.newEvent')}
          </button>
        )}
      </div>

      {error && <p className="text-red-500 text-base mb-3">{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-[#211F2D] rounded-xl p-5 mb-6">
          <p className="font-medium text-base text-ink dark:text-paper mb-4">
            {editingId ? t('admin.editEvent') : t('admin.createEventTitle')}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <input name="name" value={form.name} onChange={handleChange} placeholder={t('createEvent.eventName')} className={inputClass} required />
            <select name="category" value={form.category} onChange={handleChange} className={inputClass} required>
              <option value="">{t('createEvent.selectCategory')}</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
            <input name="venue" value={form.venue} onChange={handleChange} placeholder={t('createEvent.venue')} className={inputClass} required />
            <input name="date" type="date" value={form.date} onChange={handleChange} className={inputClass} required />
            <input name="time" type="time" value={form.time} onChange={handleChange} className={inputClass} required />
            <input name="ticketPrice" type="number" value={form.ticketPrice} onChange={handleChange} placeholder={t('createEvent.ticketPrice')} className={inputClass} required />
            <input name="totalSeats" type="number" value={form.totalSeats} onChange={handleChange} placeholder={t('createEvent.totalSeats')} className={inputClass} required />
          </div>
          <textarea name="description" value={form.description} onChange={handleChange} placeholder={t('createEvent.description')} className={`w-full ${inputClass} mb-3`} rows={3} required />
          <div className="flex gap-2">
            <button type="submit" className="bg-ink dark:bg-[#0D0C14] text-white text-base font-medium px-5 py-3 rounded-lg">
              {editingId ? t('admin.saveChanges') : t('admin.createEventTitle')}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="text-ink-70 dark:text-gray-400 text-base px-5 py-3">
              {t('admin.cancel')}
            </button>
          </div>
        </form>
      )}

      {view === 'approved' ? (
        <div className="bg-white dark:bg-[#211F2D] rounded-lg overflow-x-auto">
          <div className="min-w-[640px]">
            <div className="grid grid-cols-6 px-4 py-3 border-b border-gray-100 dark:border-gray-700 text-ink-70 dark:text-gray-400 text-xs font-medium">
              <span>{t('admin.name')}</span><span>{t('admin.venue')}</span><span>{t('admin.date')}</span><span>{t('admin.seats')}</span><span>{t('admin.featured')}</span><span>{t('admin.actions')}</span>
            </div>
            {events.map((event) => {
              const isCurrentlyFeatured =
                event.isFeatured && event.featuredUntil && new Date(event.featuredUntil) > new Date();
              return (
                <div
                  key={event._id}
                  className={`grid grid-cols-6 px-4 py-3 border-b border-gray-50 dark:border-gray-800 items-center text-sm ${
                    isCurrentlyFeatured ? 'bg-amber/10' : ''
                  }`}
                >
                  <span className="text-ink dark:text-paper flex items-center gap-1.5">
                    {isCurrentlyFeatured && <span className="text-amber">★</span>}
                    {event.name}
                  </span>
                  <span className="text-ink-70 dark:text-gray-400">{event.venue}</span>
                  <span className="text-ink-70 dark:text-gray-400">{new Date(event.date).toLocaleDateString()}</span>
                  <span className="text-ink-70 dark:text-gray-400">{event.availableSeats}/{event.totalSeats}</span>
                  <span className={isCurrentlyFeatured ? 'text-amber font-medium' : 'text-gray-400'}>
                    {isCurrentlyFeatured ? 'Yes' : '—'}
                  </span>
                  <div className="flex gap-3">
                    <button onClick={() => openEditForm(event)} className="text-violet font-medium">{t('admin.edit')}</button>
                    <button onClick={() => handleDelete(event._id)} className="text-red-500 font-medium">{t('admin.delete')}</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#211F2D] rounded-lg overflow-x-auto">
          <div className="min-w-[600px]">
            <div className="grid grid-cols-5 px-4 py-3 border-b border-gray-100 dark:border-gray-700 text-ink-70 dark:text-gray-400 text-xs font-medium">
              <span>{t('admin.name')}</span><span>{t('admin.organizer')}</span><span>{t('admin.venue')}</span><span>{t('admin.date')}</span><span>{t('admin.actions')}</span>
            </div>
            {events.length === 0 ? (
              <p className="text-ink-70 dark:text-gray-400 text-base px-4 py-6">{t('admin.noPending')}</p>
            ) : (
              [...events]
                .sort((a, b) => (b.isFeatured === true) - (a.isFeatured === true))
                .map((event) => (
                  <div
                    key={event._id}
                    className={`grid grid-cols-5 px-4 py-3 border-b border-gray-50 dark:border-gray-800 items-center text-sm ${
                      event.isFeatured ? 'bg-amber/10' : ''
                    }`}
                  >
                    <span className="text-ink dark:text-paper flex items-center gap-1.5">
                      {event.isFeatured && <span className="text-amber" title="Paid to feature">★</span>}
                      {event.name}
                    </span>
                    <span className="text-ink-70 dark:text-gray-400">{event.organizer?.fullName}</span>
                    <span className="text-ink-70 dark:text-gray-400">{event.venue}</span>
                    <span className="text-ink-70 dark:text-gray-400">{new Date(event.date).toLocaleDateString()}</span>
                    <div className="flex gap-3">
                      <button onClick={() => handleApproval(event._id, 'Approved')} className="text-green-600 dark:text-green-400 font-medium">
                        {t('admin.approve')}
                      </button>
                      <button onClick={() => handleApproval(event._id, 'Rejected')} className="text-red-500 font-medium">
                        {t('admin.reject')}
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageEvents;
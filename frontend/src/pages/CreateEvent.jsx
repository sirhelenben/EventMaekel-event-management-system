import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { createMyEvent } from '../api/myEvents';
import { getCategories } from '../api/categories';
import { initializeFeaturePayment } from '../api/featurePayment';
import { uploadEventMedia } from '../api/media';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  name: '', description: '', category: '', venue: '', date: '', time: '',
  ticketPrice: '', totalSeats: '',
};

function CreateEvent() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [wantsFeatured, setWantsFeatured] = useState(false);
  const [images, setImages] = useState([]);
  const [video, setVideo] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const newEvent = await createMyEvent(form);
      await refreshUser();

      if (images.length > 0 || video) {
        await uploadEventMedia(newEvent._id, images, video);
      }

      if (wantsFeatured) {
        const { checkoutUrl, txRef } = await initializeFeaturePayment(newEvent._id);
        localStorage.setItem('pendingTxRef', txRef);
        window.location.href = checkoutUrl;
        return;
      }

      setSubmitted(true);
    } catch (err) {
      console.error('CreateEvent error:', err);
      setError(err.response?.data?.message || 'Failed to create event.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-paper dark:bg-ink flex items-center justify-center px-4">
        <div className="bg-white dark:bg-[#211F2D] rounded-xl p-8 max-w-sm w-full text-center">
          <h1 className="font-display text-2xl text-ink dark:text-paper mb-2">{t('createEvent.submitted')}</h1>
          <p className="text-ink-70 dark:text-gray-400 text-base mb-5">{t('createEvent.submittedMessage')}</p>
          <button onClick={() => navigate('/')} className="text-violet font-medium text-base">
            {t('createEvent.backToEvents')}
          </button>
        </div>
      </div>
    );
  }

  const inputClass = "border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 text-base";

  return (
    <div className="min-h-screen bg-paper dark:bg-ink px-4 sm:px-6 py-10 max-w-2xl mx-auto">
      <h1 className="font-display text-3xl text-ink dark:text-paper mb-1">{t('createEvent.title')}</h1>
      <p className="text-ink-70 dark:text-gray-400 text-base mb-6">{t('createEvent.subtitle')}</p>

      {error && <p className="text-red-500 text-base mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#211F2D] rounded-xl p-5 sm:p-6">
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
        <textarea name="description" value={form.description} onChange={handleChange} placeholder={t('createEvent.description')} className={`w-full ${inputClass} mb-4`} rows={3} required />

        <div className="mb-4">
          <label className="text-ink dark:text-paper text-base font-medium mb-2 block">{t('createEvent.photos')}</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setImages(Array.from(e.target.files).slice(0, 6))}
            className={`w-full ${inputClass} file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-violet/10 file:text-violet file:text-sm`}
          />
          {images.length > 0 && (
            <p className="text-ink-70 dark:text-gray-400 text-sm mt-1.5">
              {t('createEvent.photosSelected', { count: images.length })}
            </p>
          )}
        </div>

        <div className="mb-4">
          <label className="text-ink dark:text-paper text-base font-medium mb-2 block">{t('createEvent.video')}</label>
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setVideo(e.target.files[0] || null)}
            className={`w-full ${inputClass} file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-violet/10 file:text-violet file:text-sm`}
          />
          {video && <p className="text-ink-70 dark:text-gray-400 text-sm mt-1.5">{video.name}</p>}
        </div>

        <label className="flex items-start gap-2.5 bg-amber/10 rounded-lg p-4 mb-4 cursor-pointer">
          <input
            type="checkbox"
            checked={wantsFeatured}
            onChange={(e) => setWantsFeatured(e.target.checked)}
            className="mt-1 w-4 h-4"
          />
          <span className="text-sm text-ink dark:text-paper">
            <span className="font-medium text-base">{t('createEvent.featureLabel')}</span>
            <br />
            <span className="text-ink-70 dark:text-gray-400">{t('createEvent.featureSubtext')}</span>
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="bg-violet text-white text-base font-medium px-5 py-3 rounded-lg disabled:opacity-60 w-full sm:w-auto"
        >
          {submitting
            ? wantsFeatured ? t('createEvent.redirecting') : t('createEvent.submitting')
            : wantsFeatured ? t('createEvent.submitAndPay') : t('createEvent.submitForReview')}
        </button>
      </form>
    </div>
  );
}

export default CreateEvent;
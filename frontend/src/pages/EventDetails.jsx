import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getEventById } from '../api/events';
import { useAuth } from '../context/AuthContext';
import { localizedCategoryName } from '../utils/localize';

function EventDetails() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const data = await getEventById(id);
        setEvent(data);
      } catch (err) {
        setError(t('event.eventNotFound'));
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id, t]);

  const handleBookNow = () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/book/${id}` } } });
      return;
    }
    navigate(`/book/${id}`);
  };

  if (loading) return <p className="text-center mt-10 text-ink-70 dark:text-gray-400 text-base">{t('common.loading')}</p>;
  if (error) return <p className="text-center mt-10 text-red-500 text-base">{error}</p>;

  return (
    <div className="min-h-screen bg-paper dark:bg-ink">
      <div className="h-40 sm:h-56 bg-gradient-to-br from-orange-300 to-violet-300 relative">
        {event.isFeatured && (
          <span className="absolute top-4 left-4 bg-amber text-[#412402] text-sm font-medium px-3 py-1.5 rounded-full">
            ★ {t('event.featured')}
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-6 p-4 sm:p-6 max-w-4xl mx-auto">
        <div className="flex-[2]">
          <span className="inline-block bg-violet/10 text-violet text-sm font-medium px-3 py-1 rounded-full">
            {localizedCategoryName(event.category, i18n.language) || 'General'}
          </span>
          <h1 className="font-display text-3xl text-ink dark:text-paper mt-3">{event.name}</h1>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-ink-70 dark:text-gray-400 text-base mt-3 mb-4">
            <span>📍 {event.venue}</span>
            <span>
              📅 {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}, {event.time}
            </span>
          </div>
          <p className="text-ink-70 dark:text-gray-400 text-base leading-relaxed">{event.description}</p>

          {event.gallery && event.gallery.length > 0 && (
            <div className="mt-6">
              <p className="text-ink dark:text-paper font-medium text-base mb-3">{t('event.photos')}</p>
              <div className="grid grid-cols-3 gap-2">
                {event.gallery.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`${event.name} ${i + 1}`}
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                ))}
              </div>
            </div>
          )}

          {event.video && (
            <div className="mt-6">
              <p className="text-ink dark:text-paper font-medium text-base mb-3">{t('event.video')}</p>
              <video src={event.video} controls className="w-full rounded-lg" />
            </div>
          )}

          <div className="flex gap-6 mt-5">
            <div>
              <p className="text-gray-400 text-sm">{t('event.seatsLeft')}</p>
              <p className="text-ink dark:text-paper font-medium text-base mt-0.5">
                {event.availableSeats} / {event.totalSeats}
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">{t('event.organizer')}</p>
              <p className="text-ink dark:text-paper font-medium text-base mt-0.5">{event.organizer?.fullName}</p>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="bg-white dark:bg-[#211F2D] rounded-xl p-5 sm:sticky sm:top-4">
            <p className="text-ink-70 dark:text-gray-400 text-sm">{t('event.pricePerTicket')}</p>
            <p className="text-ink dark:text-paper font-display text-2xl mt-1 mb-4">{event.ticketPrice} ETB</p>
            <button
              onClick={handleBookNow}
              disabled={event.availableSeats === 0}
              className="w-full bg-coral text-[#4A1B0C] font-medium text-base py-3.5 rounded-lg hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {event.availableSeats === 0 ? t('event.soldOut') : `${t('event.bookNow')} →`}
            </button>
            <p className="text-gray-400 text-sm text-center mt-3">{t('event.secureCheckout')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventDetails;
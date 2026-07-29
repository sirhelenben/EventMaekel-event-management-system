import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getMyEvents } from '../api/organizer';
import { initializeFeaturePayment } from '../api/featurePayment';

const approvalColor = {
  Pending: 'text-amber',
  Approved: 'text-green-600 dark:text-green-400',
  Rejected: 'text-red-500',
};

function MyEvents() {
  const { t } = useTranslation();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadEvents = async () => {
    try {
      const data = await getMyEvents();
      setEvents(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleFeature = async (eventId) => {
    try {
      const { checkoutUrl, txRef } = await initializeFeaturePayment(eventId);
      localStorage.setItem('pendingTxRef', txRef);
      window.location.href = checkoutUrl;
    } catch (err) {
      alert('Failed to start feature payment.');
    }
  };

  if (loading) return <p className="text-center mt-10 text-ink-70 dark:text-gray-400 text-base">{t('common.loading')}</p>;

  return (
    <div className="min-h-screen bg-paper dark:bg-ink px-4 sm:px-6 py-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl sm:text-3xl text-ink dark:text-paper">{t('myEvents.title')}</h1>
        <Link to="/create-event" className="bg-violet text-white text-base font-medium px-4 sm:px-5 py-3 rounded-lg">
          {t('myEvents.newEvent')}
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-ink-70 dark:text-gray-400 text-base mb-4">{t('myEvents.empty')}</p>
          <Link to="/create-event" className="text-violet font-medium text-base">{t('myEvents.createFirst')}</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {events.map((event) => {
            const isCurrentlyFeatured =
              event.isFeatured && event.featuredUntil && new Date(event.featuredUntil) > new Date();
            return (
              <Link to={`/my-events/${event._id}`} key={event._id} className="bg-white dark:bg-[#211F2D] rounded-xl p-4 block">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-base text-ink dark:text-paper flex items-center gap-1.5 truncate">
                      {isCurrentlyFeatured && <span className="text-amber">★</span>}
                      {event.name}
                    </p>
                    <p className="text-ink-70 dark:text-gray-400 text-sm mt-1">
                      {event.venue} · {new Date(event.date).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`text-sm font-medium whitespace-nowrap ${approvalColor[event.approvalStatus]}`}>
                    {event.approvalStatus}
                  </span>
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50 dark:border-gray-700">
                  <span className="text-ink-70 dark:text-gray-400 text-sm">
                    {event.availableSeats}/{event.totalSeats} {t('myEvents.seatsLeft')}
                  </span>
                  {event.approvalStatus === 'Approved' && !isCurrentlyFeatured ? (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleFeature(event._id);
                      }}
                      className="text-amber text-base font-medium"
                    >
                      {t('myEvents.featureThis')}
                    </button>
                  ) : isCurrentlyFeatured ? (
                    <span className="text-amber text-base">
                      {t('myEvents.featuredUntil', { date: new Date(event.featuredUntil).toLocaleDateString() })}
                    </span>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyEvents;
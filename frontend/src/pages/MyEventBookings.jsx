import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getBookingsForEvent } from '../api/organizer';
import { initializeFeaturePayment } from '../api/featurePayment';

const statusColor = {
  Confirmed: 'text-green-600 dark:text-green-400',
  Pending: 'text-amber',
  Cancelled: 'text-red-500',
};

function MyEventBookings() {
  const { t } = useTranslation();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBookingsForEvent(id).then(setData).finally(() => setLoading(false));
  }, [id]);

  const handleFeature = async () => {
    try {
      const { checkoutUrl, txRef } = await initializeFeaturePayment(id);
      localStorage.setItem('pendingTxRef', txRef);
      window.location.href = checkoutUrl;
    } catch (err) {
      alert('Failed to start feature payment.');
    }
  };

  if (loading) return <p className="text-center mt-10 text-ink-70 dark:text-gray-400 text-base">{t('common.loading')}</p>;
  if (!data) return <p className="text-center mt-10 text-red-500 text-base">{t('event.eventNotFound')}</p>;

  const { event, bookings, totalRevenue, totalSeatsBooked } = data;
  const isCurrentlyFeatured =
    event.isFeatured && event.featuredUntil && new Date(event.featuredUntil) > new Date();

  return (
    <div className="min-h-screen bg-paper dark:bg-ink px-4 sm:px-6 py-10 max-w-3xl mx-auto">
      <Link to="/my-events" className="text-violet text-sm font-medium">{t('eventBookings.backToMyEvents')}</Link>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mt-2 mb-6">
        <div>
          <h1 className="font-display text-2xl text-ink dark:text-paper mb-1 flex items-center gap-2">
            {isCurrentlyFeatured && <span className="text-amber">★</span>}
            {event.name}
          </h1>
          <p className="text-ink-70 dark:text-gray-400 text-base">{event.venue} · {new Date(event.date).toLocaleDateString()}</p>
        </div>

        <div className="flex flex-col sm:items-end gap-2">
          <Link
            to={`/my-events/${event._id}/check-in`}
            className="bg-violet/10 text-violet text-base font-medium px-4 py-3 rounded-lg whitespace-nowrap w-fit"
          >
            📷 Check in attendees
          </Link>

          {event.approvalStatus === 'Approved' && (
            isCurrentlyFeatured ? (
              <span className="bg-amber/10 text-amber text-base font-medium px-4 py-3 rounded-lg whitespace-nowrap w-fit">
                {t('myEvents.featuredUntil', { date: new Date(event.featuredUntil).toLocaleDateString() })}
              </span>
            ) : (
              <button
                onClick={handleFeature}
                className="bg-amber/10 text-amber text-base font-medium px-4 py-3 rounded-lg whitespace-nowrap w-fit"
              >
                {t('myEvents.featureThis')}
              </button>
            )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
        <div className="bg-white dark:bg-[#211F2D] rounded-lg p-4">
          <p className="text-ink-70 dark:text-gray-400 text-sm mb-1">{t('eventBookings.totalRevenue')}</p>
          <p className="text-ink dark:text-paper text-2xl font-medium">{totalRevenue} ETB</p>
        </div>
        <div className="bg-white dark:bg-[#211F2D] rounded-lg p-4">
          <p className="text-ink-70 dark:text-gray-400 text-sm mb-1">{t('eventBookings.seatsBooked')}</p>
          <p className="text-ink dark:text-paper text-2xl font-medium">{totalSeatsBooked}</p>
        </div>
        <div className="bg-white dark:bg-[#211F2D] rounded-lg p-4">
          <p className="text-ink-70 dark:text-gray-400 text-sm mb-1">{t('eventBookings.seatsLeft')}</p>
          <p className="text-ink dark:text-paper text-2xl font-medium">{event.availableSeats}</p>
        </div>
      </div>

      <p className="font-medium text-base text-ink dark:text-paper mb-3">{t('eventBookings.bookings')}</p>
      {bookings.length === 0 ? (
        <p className="text-ink-70 dark:text-gray-400 text-base">{t('eventBookings.noBookings')}</p>
      ) : (
        <div className="bg-white dark:bg-[#211F2D] rounded-lg overflow-x-auto">
          <div className="min-w-[480px]">
            <div className="grid grid-cols-4 px-4 py-3 border-b border-gray-100 dark:border-gray-700 text-ink-70 dark:text-gray-400 text-xs font-medium">
              <span>{t('eventBookings.customer')}</span><span>{t('eventBookings.booking')}</span><span>{t('eventBookings.seats')}</span><span>{t('eventBookings.status')}</span>
            </div>
            {bookings.map((b) => (
              <div key={b._id} className="grid grid-cols-4 px-4 py-3 border-b border-gray-50 dark:border-gray-800 items-center text-sm">
                <span className="text-ink dark:text-paper">{b.customer?.fullName}</span>
                <span className="text-ink dark:text-paper font-mono">{b.bookingNumber}</span>
                <span className="text-ink-70 dark:text-gray-400">{b.ticketQuantity}</span>
                <span className={`font-medium ${statusColor[b.status]}`}>{b.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default MyEventBookings;
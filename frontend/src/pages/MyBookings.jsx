import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getMyBookings } from '../api/bookings';
import { QRCodeSVG } from 'qrcode.react';

const statusStyles = {
  Confirmed: 'bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400',
  Pending: 'bg-amber/20 text-[#633806] dark:text-amber',
  Cancelled: 'bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400',
};

function MyBookings() {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const data = await getMyBookings();
        setBookings(data);
      } catch (err) {
        console.error('Failed to load bookings', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  if (loading) return <p className="text-center mt-10 text-ink-70 dark:text-gray-400 text-base">{t('myBookings.loading')}</p>;

  return (
    <div className="min-h-screen bg-paper dark:bg-ink px-4 sm:px-6 py-10 max-w-2xl mx-auto">
      <h1 className="font-display text-3xl text-ink dark:text-paper mb-6">{t('myBookings.title')}</h1>

      {bookings.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-ink-70 dark:text-gray-400 text-base mb-4">{t('myBookings.empty')}</p>
          <Link to="/" className="text-violet font-medium text-base">{t('myBookings.browseEvents')}</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {bookings.map((booking) => (
            <div key={booking._id} className="flex bg-white dark:bg-[#211F2D] rounded-xl overflow-hidden">
              <div className="flex-1 p-4">
                <p className="font-medium text-base text-ink dark:text-paper">{booking.event?.name}</p>
                <p className="text-ink-70 dark:text-gray-400 text-sm mt-1">
                  {booking.event?.venue} ·{' '}
                  {new Date(booking.event?.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
                <p className="text-gray-400 text-sm font-mono mt-2">{booking.bookingNumber}</p>

                {booking.status === 'Confirmed' && (
                  <div className="mt-3 pt-3 border-t border-dashed border-gray-200 dark:border-gray-700 flex items-center gap-3">
                    <QRCodeSVG value={booking.bookingNumber} size={56} />
                    <p className="text-ink-70 dark:text-gray-400 text-xs">
                      Show this at the door
                    </p>
                  </div>
                )}
              </div>

              <div className="relative border-l-2 border-dashed border-gray-200 dark:border-gray-600">
                <div className="w-4 h-4 rounded-full bg-paper dark:bg-[#211F2D] absolute -top-2 -left-[9px]"></div>
                <div className="w-4 h-4 rounded-full bg-paper dark:bg-[#211F2D] absolute -bottom-2 -left-[9px]"></div>
              </div>

              <div className="w-[100px] flex flex-col items-center justify-center gap-1.5 p-3">
                <span className="text-ink dark:text-paper text-sm font-medium">{booking.ticketQuantity} ticket(s)</span>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusStyles[booking.status]}`}>
                  {booking.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
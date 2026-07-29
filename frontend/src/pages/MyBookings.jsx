import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyBookings } from '../api/bookings';
import { QRCodeSVG } from 'qrcode.react';

const statusStyles = {
  Confirmed: 'bg-green-50 text-green-700',
  Pending: 'bg-amber/20 text-[#633806]',
  Cancelled: 'bg-red-50 text-red-600',
};

function MyBookings() {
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

  if (loading) return <p className="text-center mt-10 text-ink-70">Loading your bookings...</p>;

  return (
    <div className="min-h-screen bg-paper px-6 py-10 max-w-2xl mx-auto">
      <h1 className="font-display text-2xl text-ink mb-6">My bookings</h1>

      {bookings.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-ink-70 mb-4">You haven't booked any events yet.</p>
          <Link to="/" className="text-violet font-medium text-sm">Browse events →</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {bookings.map((booking) => (
            <div key={booking._id} className="flex bg-white rounded-xl overflow-hidden">
              <div className="flex-1 p-4">
                <p className="font-medium text-sm text-ink">{booking.event?.name}</p>
                <p className="text-ink-70 text-xs mt-1">
                  {booking.event?.venue} ·{' '}
                  {new Date(booking.event?.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
                <p className="text-gray-400 text-xs font-mono mt-2">{booking.bookingNumber}</p>
                
              </div>
              
{booking.status === 'Confirmed' && (
  <div className="mt-3 pt-3 border-t border-dashed border-gray-200 dark:border-gray-700 flex items-center gap-3">
    <QRCodeSVG value={booking.bookingNumber} size={56} />
    <p className="text-ink-70 dark:text-gray-400 text-xs">
      Show this at the door
    </p>
  </div>
)}

              <div className="relative border-l-2 border-dashed border-gray-200">
                <div className="w-4 h-4 rounded-full bg-paper absolute -top-2 -left-[9px]"></div>
                <div className="w-4 h-4 rounded-full bg-paper absolute -bottom-2 -left-[9px]"></div>
              </div>

              <div className="w-[100px] flex flex-col items-center justify-center gap-1.5 p-3">
                <span className="text-ink text-xs font-medium">{booking.ticketQuantity} ticket(s)</span>
                <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${statusStyles[booking.status]}`}>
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
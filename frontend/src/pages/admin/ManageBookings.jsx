import { useState, useEffect } from 'react';
import { getAllBookings, updateBookingStatus } from '../../api/bookings';

const statusColor = {
  Confirmed: 'text-green-600',
  Pending: 'text-amber',
  Cancelled: 'text-red-500',
};

function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = async () => {
    try {
      const data = await getAllBookings();
      setBookings(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateBookingStatus(id, newStatus);
      loadBookings(); // refetch so seat counts / statuses stay accurate everywhere
    } catch (err) {
      alert('Failed to update booking.');
    }
  };

  if (loading) return <p className="text-ink-70">Loading...</p>;

  return (
    <div>
      <h1 className="font-display text-xl text-ink mb-5">Manage bookings</h1>

      <div className="bg-white rounded-lg overflow-hidden">
        <div className="grid grid-cols-6 px-4 py-2.5 border-b border-gray-100 text-ink-70 text-xs font-medium">
          <span>Booking</span><span>Event</span><span>Customer</span><span>Seats</span><span>Status</span><span>Action</span>
        </div>
        {bookings.map((booking) => (
          <div key={booking._id} className="grid grid-cols-6 px-4 py-3 border-b border-gray-50 items-center text-xs">
            <span className="text-ink font-mono">{booking.bookingNumber}</span>
            <span className="text-ink">{booking.event?.name}</span>
            <span className="text-ink-70">{booking.customer?.fullName}</span>
            <span className="text-ink-70">{booking.ticketQuantity}</span>
            <span className={`font-medium ${statusColor[booking.status]}`}>{booking.status}</span>
            <div className="flex gap-2">
              {booking.status !== 'Confirmed' && (
                <button onClick={() => handleStatusChange(booking._id, 'Confirmed')} className="text-green-600 font-medium">
                  Confirm
                </button>
              )}
              {booking.status !== 'Cancelled' && (
                <button onClick={() => handleStatusChange(booking._id, 'Cancelled')} className="text-red-500 font-medium">
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ManageBookings;
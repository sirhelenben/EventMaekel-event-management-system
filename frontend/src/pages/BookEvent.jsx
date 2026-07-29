import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getEventById } from '../api/events';
import { createBooking } from '../api/bookings';
import { initializePayment } from '../api/payments';
import { useAuth } from '../context/AuthContext';

function BookEvent() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [attendeeName, setAttendeeName] = useState(user?.fullName || '');
  const [attendeePhone, setAttendeePhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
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

  const increaseQty = () => {
    if (event && quantity < event.availableSeats) setQuantity(quantity + 1);
  };
  const decreaseQty = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleConfirmAndPay = async () => {
    if (!attendeeName || !attendeePhone) {
      setError(t('booking.fillAttendeeInfo'));
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const booking = await createBooking({
        eventId: id,
        ticketQuantity: quantity,
        attendeeInfo: [{ name: attendeeName, email: user.email, phone: attendeePhone }],
      });

      const { checkoutUrl, txRef } = await initializePayment(booking._id);
      localStorage.setItem('pendingTxRef', txRef);
      window.location.href = checkoutUrl;
    } catch (err) {
      setError(err.response?.data?.message || t('booking.somethingWrong'));
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-center mt-10 text-ink-70 dark:text-gray-400 text-base">{t('common.loading')}</p>;
  if (error && !event) return <p className="text-center mt-10 text-red-500 text-base">{error}</p>;

  const total = event.ticketPrice * quantity;

  return (
    <div className="min-h-screen bg-paper dark:bg-ink flex justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <p className="text-gray-400 text-sm mb-1">{t('booking.step1of2')}</p>
        <h1 className="font-display text-2xl text-ink dark:text-paper mb-6">{t('booking.confirmTickets')}</h1>

        <div className="bg-white dark:bg-[#211F2D] rounded-xl p-5 mb-4">
          <p className="font-medium text-base text-ink dark:text-paper">{event.name}</p>
          <p className="text-ink-70 dark:text-gray-400 text-sm mt-1">
            {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {event.venue}
          </p>
        </div>

        <div className="flex items-center justify-between bg-white dark:bg-[#211F2D] rounded-xl px-5 py-4 mb-4">
          <span className="text-ink dark:text-paper text-base">{t('booking.numberOfTickets')}</span>
          <div className="flex items-center gap-4">
            <button
              onClick={decreaseQty}
              className="w-9 h-9 rounded-full bg-gray-100 dark:bg-[#16141F] flex items-center justify-center text-ink dark:text-paper text-lg"
            >
              −
            </button>
            <span className="font-medium text-ink dark:text-paper text-lg w-5 text-center">{quantity}</span>
            <button
              onClick={increaseQty}
              className="w-9 h-9 rounded-full bg-gray-100 dark:bg-[#16141F] flex items-center justify-center text-ink dark:text-paper text-lg"
            >
              +
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-[#211F2D] rounded-xl p-5 mb-4">
          <p className="font-medium text-base text-ink dark:text-paper mb-3">{t('booking.attendeeDetails')}</p>
          <input
            type="text"
            placeholder={t('booking.fullNamePlaceholder')}
            value={attendeeName}
            onChange={(e) => setAttendeeName(e.target.value)}
            className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 mb-2 text-base"
          />
          <input
            type="tel"
            placeholder={t('booking.phonePlaceholder')}
            value={attendeePhone}
            onChange={(e) => setAttendeePhone(e.target.value)}
            className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 text-base"
          />
        </div>

        {error && <p className="text-red-500 text-base mb-3">{error}</p>}

        <div className="border-t border-dashed border-gray-300 dark:border-gray-700 pt-4 mb-5">
          <div className="flex justify-between text-base text-ink-70 dark:text-gray-400 mb-2">
            <span>{quantity} × {event.ticketPrice} ETB</span>
            <span>{total} ETB</span>
          </div>
          <div className="flex justify-between font-medium text-ink dark:text-paper text-base">
            <span>{t('booking.total')}</span>
            <span>{total} ETB</span>
          </div>
        </div>

        <button
          onClick={handleConfirmAndPay}
          disabled={submitting}
          className="w-full bg-coral text-[#4A1B0C] font-medium text-base py-4 rounded-lg disabled:opacity-60"
        >
          {submitting ? t('booking.redirecting') : `🔒 ${t('booking.payWithChapa', { amount: total })}`}
        </button>
      </div>
    </div>
  );
}

export default BookEvent;
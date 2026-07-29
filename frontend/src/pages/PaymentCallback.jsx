import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { verifyPayment } from '../api/payments';
import { verifyFeaturePayment } from '../api/featurePayment';

function PaymentCallback() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('checking');
  const [paymentType, setPaymentType] = useState('booking');

  useEffect(() => {
    const txRef =
      searchParams.get('trx_ref') ||
      searchParams.get('tx_ref') ||
      localStorage.getItem('pendingTxRef');

    const checkPayment = async () => {
      if (!txRef) {
        setStatus('failed');
        return;
      }
      const isFeature = txRef.startsWith('FEAT-');
      setPaymentType(isFeature ? 'feature' : 'booking');

      try {
        const result = isFeature
          ? await verifyFeaturePayment(txRef)
          : await verifyPayment(txRef);
        setStatus(result.status);
        localStorage.removeItem('pendingTxRef');
      } catch (err) {
        setStatus('failed');
      }
    };
    checkPayment();
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-paper dark:bg-ink flex items-center justify-center px-4">
      <div className="bg-white dark:bg-[#211F2D] rounded-xl p-8 max-w-sm w-full text-center">
        {status === 'checking' && <p className="text-ink-70 dark:text-gray-400 text-base">{t('payment.confirming')}</p>}

        {status === 'success' && (
          <>
            <p className="text-4xl mb-3 animate-stamp">{paymentType === 'feature' ? '⭐' : '🎟️'}</p>
            <h1 className="font-display text-2xl text-ink dark:text-paper mb-2">
              {paymentType === 'feature' ? t('payment.eventFeatured') : t('payment.bookingConfirmed')}
            </h1>
            <p className="text-ink-70 dark:text-gray-400 text-base mb-5">
              {paymentType === 'feature' ? t('payment.featuredMessage') : t('payment.bookingMessage')}
            </p>
            <Link
              to={paymentType === 'feature' ? '/my-events' : '/my-bookings'}
              className="text-violet font-medium text-base"
            >
              {paymentType === 'feature' ? t('payment.viewMyEvents') : t('payment.viewMyBookings')}
            </Link>
          </>
        )}

        {status === 'pending' && (
          <>
            <h1 className="font-display text-2xl text-ink dark:text-paper mb-2">{t('payment.stillProcessing')}</h1>
            <p className="text-ink-70 dark:text-gray-400 text-base">{t('payment.processingMessage')}</p>
          </>
        )}

        {status === 'failed' && (
          <>
            <h1 className="font-display text-2xl text-ink dark:text-paper mb-2">{t('payment.notCompleted')}</h1>
            <p className="text-ink-70 dark:text-gray-400 text-base mb-5">{t('payment.notCompletedMessage')}</p>
            <Link to="/" className="text-violet font-medium text-base">{t('payment.backToEvents')}</Link>
          </>
        )}
      </div>
    </div>
  );
}

export default PaymentCallback;
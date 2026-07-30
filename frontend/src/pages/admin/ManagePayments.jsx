import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getAllPayments } from '../../api/adminPayments';

const statusColor = {
  Paid: 'text-green-600 dark:text-green-400',
  Pending: 'text-amber',
  Cancelled: 'text-red-500',
};

function ManagePayments() {
  const { t } = useTranslation();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPayments = async () => {
      try {
        const data = await getAllPayments();
        setPayments(data);
      } finally {
        setLoading(false);
      }
    };
    loadPayments();
  }, []);

  if (loading) return <p className="text-ink-70 dark:text-gray-400 text-base">{t('common.loading')}</p>;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="font-display text-2xl text-ink dark:text-paper">{t('admin.payments')}</h1>
        <div className="bg-white dark:bg-[#211F2D] rounded-lg px-4 py-3">
          <p className="text-ink-70 dark:text-gray-400 text-xs">{t('admin.totalFeesEarned')}</p>
          <p className="text-ink dark:text-paper text-xl font-medium">
            {payments.reduce((sum, p) => sum + (p.status === 'Paid' ? (p.platformFee || 0) : 0), 0)} ETB
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#211F2D] rounded-lg overflow-x-auto">
        <div className="min-w-[700px]">
          <div className="grid grid-cols-6 px-4 py-3 border-b border-gray-100 dark:border-gray-700 text-ink-70 dark:text-gray-400 text-xs font-medium">
            <span>{t('admin.event')}</span><span>{t('admin.customer')}</span><span>{t('admin.total')}</span><span>{t('admin.platformFee')}</span><span>{t('admin.organizerGets')}</span><span>{t('admin.status')}</span>
          </div>
          {payments.map((payment) => (
            <div key={payment._id} className="grid grid-cols-6 px-4 py-3 border-b border-gray-50 dark:border-gray-800 items-center text-sm">
              <span className="text-ink dark:text-paper">
                {payment.paymentType === 'Feature'
                  ? `${payment.event?.name || '—'} (Featured)`
                  : payment.booking?.event?.name || '—'}
              </span>
              <span className="text-ink-70 dark:text-gray-400">
                {payment.paymentType === 'Feature' ? '—' : payment.booking?.customer?.fullName || '—'}
              </span>
              <span className="text-ink-70 dark:text-gray-400">{payment.amount} ETB</span>
              <span className="text-amber font-medium">{payment.platformFee || 0} ETB</span>
              <span className="text-ink-70 dark:text-gray-400">{payment.organizerAmount || 0} ETB</span>
              <span className={`font-medium ${statusColor[payment.status]}`}>{payment.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ManagePayments;
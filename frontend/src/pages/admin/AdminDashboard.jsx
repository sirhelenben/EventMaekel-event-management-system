import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getDashboardStats } from '../../api/stats';

function AdminDashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to load stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <p className="text-ink-70 dark:text-gray-400 text-base">{t('common.loading')}</p>;

  return (
    <div>
      <h1 className="font-display text-2xl text-ink dark:text-paper mb-6">{t('admin.dashboard')}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
        <div className="bg-white dark:bg-[#211F2D] rounded-lg p-4">
          <p className="text-ink-70 dark:text-gray-400 text-sm mb-1.5">{t('admin.totalEvents')}</p>
          <p className="text-ink dark:text-paper text-2xl font-medium">{stats.totalEvents}</p>
        </div>
        <div className="bg-white dark:bg-[#211F2D] rounded-lg p-4">
          <p className="text-ink-70 dark:text-gray-400 text-sm mb-1.5">{t('admin.bookings')}</p>
          <p className="text-ink dark:text-paper text-2xl font-medium">{stats.totalBookings}</p>
        </div>
        <div className="bg-white dark:bg-[#211F2D] rounded-lg p-4">
          <p className="text-ink-70 dark:text-gray-400 text-sm mb-1.5">{t('admin.revenue')}</p>
          <p className="text-ink dark:text-paper text-2xl font-medium">{stats.totalRevenue} ETB</p>
        </div>
      </div>

      <p className="font-medium text-base text-ink dark:text-paper mb-3">{t('admin.recentBookings')}</p>
      <div className="bg-white dark:bg-[#211F2D] rounded-lg overflow-x-auto">
        <div className="min-w-[500px]">
          <div className="grid grid-cols-4 px-4 py-3 border-b border-gray-100 dark:border-gray-700">
            <span className="text-ink-70 dark:text-gray-400 text-xs font-medium">{t('eventBookings.booking')}</span>
            <span className="text-ink-70 dark:text-gray-400 text-xs font-medium">{t('admin.event')}</span>
            <span className="text-ink-70 dark:text-gray-400 text-xs font-medium">{t('admin.customer')}</span>
            <span className="text-ink-70 dark:text-gray-400 text-xs font-medium">{t('admin.status')}</span>
          </div>
          {stats.recentBookings.map((booking) => (
            <div key={booking._id} className="grid grid-cols-4 px-4 py-3 border-b border-gray-50 dark:border-gray-800 items-center">
              <span className="text-ink dark:text-paper text-sm font-mono">{booking.bookingNumber}</span>
              <span className="text-ink dark:text-paper text-sm">{booking.event?.name}</span>
              <span className="text-ink dark:text-paper text-sm">{booking.customer?.fullName}</span>
              <span className="text-ink dark:text-paper text-sm">{booking.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
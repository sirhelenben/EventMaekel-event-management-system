import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getAllUsers, getUserBookings } from '../../api/adminUsers';

const roleColor = {
  organizer: 'text-violet',
  customer: 'text-ink-70 dark:text-gray-400',
};

function ManageCustomers() {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedUserId, setExpandedUserId] = useState(null);
  const [userBookings, setUserBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const loadUsers = async (searchTerm = '') => {
    setLoading(true);
    try {
      const data = await getAllUsers(searchTerm);
      setUsers(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadUsers(search);
  };

  const toggleBookingHistory = async (userId) => {
    if (expandedUserId === userId) {
      setExpandedUserId(null); // clicking the same row again collapses it
      return;
    }
    setExpandedUserId(userId);
    setBookingsLoading(true);
    try {
      const data = await getUserBookings(userId);
      setUserBookings(data);
    } finally {
      setBookingsLoading(false);
    }
  };

  if (loading) return <p className="text-ink-70 dark:text-gray-400 text-base">{t('common.loading')}</p>;

  return (
    <div>
      <h1 className="font-display text-2xl text-ink dark:text-paper mb-6">{t('admin.manageCustomers')}</h1>

      <form onSubmit={handleSearchSubmit} className="flex gap-2 mb-5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('admin.searchByNameEmail')}
          className="flex-1 border border-gray-200 dark:border-gray-700 dark:bg-[#211F2D] dark:text-paper rounded-lg px-4 py-3 text-base max-w-xs"
        />
        <button type="submit" className="bg-ink dark:bg-[#0D0C14] text-white text-base font-medium px-5 py-3 rounded-lg">
          {t('admin.search')}
        </button>
      </form>

      <div className="bg-white dark:bg-[#211F2D] rounded-lg overflow-x-auto">
        <div className="min-w-[600px]">
          <div className="grid grid-cols-5 px-4 py-3 border-b border-gray-100 dark:border-gray-700 text-ink-70 dark:text-gray-400 text-xs font-medium">
            <span>{t('admin.fullName')}</span><span>{t('admin.emailCol')}</span><span>{t('admin.phone')}</span><span>{t('admin.roleCol')}</span><span>{t('admin.registered')}</span>
          </div>
          {users.map((user) => (
            <div key={user._id}>
              <div
                onClick={() => toggleBookingHistory(user._id)}
                className="grid grid-cols-5 px-4 py-3 border-b border-gray-50 dark:border-gray-800 items-center text-sm cursor-pointer hover:bg-gray-50 dark:hover:bg-[#16141F]"
              >
                <span className="text-ink dark:text-paper">{user.fullName}</span>
                <span className="text-ink-70 dark:text-gray-400">{user.email}</span>
                <span className="text-ink-70 dark:text-gray-400">{user.phoneNumber || '—'}</span>
                <span className={`font-medium capitalize ${roleColor[user.role]}`}>{user.role}</span>
                <span className="text-ink-70 dark:text-gray-400">{new Date(user.createdAt).toLocaleDateString()}</span>
              </div>

              {expandedUserId === user._id && (
                <div className="bg-gray-50 dark:bg-[#16141F] px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                  {bookingsLoading ? (
                    <p className="text-ink-70 dark:text-gray-400 text-sm">{t('common.loading')}</p>
                  ) : userBookings.length === 0 ? (
                    <p className="text-ink-70 dark:text-gray-400 text-sm">{t('admin.noBookingHistory')}</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {userBookings.map((b) => (
                        <div key={b._id} className="flex justify-between text-sm">
                          <span className="text-ink dark:text-paper">{b.event?.name}</span>
                          <span className="text-ink-70 dark:text-gray-400 font-mono">{b.bookingNumber}</span>
                          <span className="text-ink-70 dark:text-gray-400">{b.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ManageCustomers;
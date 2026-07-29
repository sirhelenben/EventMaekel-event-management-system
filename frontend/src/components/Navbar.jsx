import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { Search, Sun, Moon, Languages } from 'lucide-react';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const iconButtonClass =
    'w-9 h-9 flex items-center justify-center rounded-full text-gray-300 hover:text-paper hover:bg-white/10 transition-colors';

  return (
    <nav className="bg-ink dark:bg-[#0D0C14] px-4 sm:px-6 py-3 flex items-center justify-between">
      <Link to="/" className="text-paper font-display text-base sm:text-lg">EventMaekel</Link>

      <div className="flex items-center gap-1 sm:gap-2">
        <Link to="/?search=1" className={iconButtonClass} title={t('nav.search')}>
          <Search size={18} />
        </Link>

        <button onClick={toggleTheme} className={iconButtonClass} title="Toggle theme">
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <button
          onClick={() => i18n.changeLanguage(i18n.language === 'en' ? 'am' : 'en')}
          className={`${iconButtonClass} gap-1 w-auto px-2.5 text-xs font-medium`}
          title="Change language"
        >
          <Languages size={16} />
          {i18n.language === 'en' ? 'AM' : 'EN'}
        </button>

        <div className="w-px h-5 bg-white/15 mx-1 hidden sm:block" />

        <Link to="/" className="hidden sm:inline text-gray-300 text-sm hover:text-paper px-2">{t('nav.events')}</Link>

        {user ? (
          <>
            {user.role !== 'admin' && (
              <Link to="/my-bookings" className="hidden sm:inline text-gray-300 text-sm hover:text-paper px-2">
                {t('nav.myBookings')}
              </Link>
            )}
            {user.role === 'organizer' && (
              <Link to="/my-events" className="hidden sm:inline text-gray-300 text-sm hover:text-paper px-2">
                {t('nav.myEvents')}
              </Link>
            )}
            <button onClick={handleLogout} className="text-gray-300 text-xs sm:text-sm hover:text-paper px-2">
              {t('nav.logout')}
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-gray-300 text-xs sm:text-sm hover:text-paper px-2">
              {t('nav.login')}
            </Link>
            <Link
              to="/register"
              className="bg-coral text-[#4A1B0C] text-xs sm:text-sm font-medium px-3 sm:px-4 py-2 rounded-lg"
            >
              {t('nav.register')}
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
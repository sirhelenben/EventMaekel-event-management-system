import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

function Register() {
  const { t } = useTranslation();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(fullName, email, password, phoneNumber);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper dark:bg-ink flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#211F2D] rounded-xl p-8 w-full max-w-sm">
        <h1 className="font-display text-3xl text-ink dark:text-paper mb-1">{t('auth.createAccountTitle')}</h1>
        <p className="text-ink-70 dark:text-gray-400 text-base mb-6">{t('auth.registerSubtitle')}</p>

        {error && (
          <p className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-base rounded-lg px-4 py-3 mb-4">{error}</p>
        )}

        <input
          type="text"
          placeholder={t('auth.fullNamePlaceholder')}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 mb-3 text-base"
          required
        />
        <input
          type="email"
          placeholder={t('auth.emailPlaceholder')}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 mb-3 text-base"
          required
        />
        <input
          type="tel"
          placeholder={t('auth.phonePlaceholder')}
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 mb-3 text-base"
        />
        <input
          type="password"
          placeholder={t('auth.passwordPlaceholder')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 mb-5 text-base"
          required
          minLength={6}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-coral text-[#4A1B0C] font-medium text-base py-3.5 rounded-lg disabled:opacity-60"
        >
          {loading ? t('auth.creatingAccount') : t('auth.createAccountButton')}
        </button>

        <p className="text-ink-70 dark:text-gray-400 text-base text-center mt-5">
          {t('auth.alreadyHaveAccount')}{' '}
          <Link to="/login" className="text-violet font-medium">{t('auth.logInLink')}</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
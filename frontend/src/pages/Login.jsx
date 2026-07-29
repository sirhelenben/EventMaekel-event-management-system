import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      if (redirectTo) {
        navigate(redirectTo);
      } else {
        navigate(data.role === 'admin' ? '/admin' : '/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper dark:bg-ink flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#211F2D] rounded-xl p-8 w-full max-w-sm">
        <h1 className="font-display text-3xl text-ink dark:text-paper mb-1">{t('auth.welcomeBack')}</h1>
        <p className="text-ink-70 dark:text-gray-400 text-base mb-6">{t('auth.loginSubtitle')}</p>

        {error && (
          <p className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-base rounded-lg px-4 py-3 mb-4">{error}</p>
        )}

        <input
          type="email"
          placeholder={t('auth.emailPlaceholder')}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 mb-3 text-base"
          required
        />
        <input
          type="password"
          placeholder={t('auth.passwordPlaceholder')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 mb-5 text-base"
          required
        />
        <p className="text-right mb-5">
  <Link to="/forgot-password" className="text-violet text-sm font-medium">Forgot password?</Link>
</p>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-coral text-[#4A1B0C] font-medium text-base py-3.5 rounded-lg disabled:opacity-60"
        >
          {loading ? t('auth.loggingIn') : t('auth.logIn')}
        </button>

        <p className="text-ink-70 dark:text-gray-400 text-base text-center mt-5">
          {t('auth.newHere')}{' '}
          <Link to="/register" className="text-violet font-medium">{t('auth.createAccount')}</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
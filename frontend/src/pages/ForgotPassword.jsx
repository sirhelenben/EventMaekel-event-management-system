import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { requestPasswordReset } from '../api/passwordReset';

function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setSent(true); // always show success — never reveal whether the email existed
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper dark:bg-ink flex items-center justify-center px-4">
      <div className="bg-white dark:bg-[#211F2D] rounded-xl p-8 w-full max-w-sm">
        {sent ? (
          <>
            <h1 className="font-display text-2xl text-ink dark:text-paper mb-2">Check your email</h1>
            <p className="text-ink-70 dark:text-gray-400 text-base mb-5">
              If an account exists for {email}, we've sent a link to reset your password.
            </p>
            <Link to="/login" className="text-violet font-medium text-base">Back to login</Link>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <h1 className="font-display text-2xl text-ink dark:text-paper mb-1">Forgot password?</h1>
            <p className="text-ink-70 dark:text-gray-400 text-base mb-6">
              We'll email you a link to reset it.
            </p>

            {error && <p className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-base rounded-lg px-4 py-3 mb-4">{error}</p>}

            <input
              type="email"
              placeholder={t('auth.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 mb-5 text-base"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-coral text-[#4A1B0C] font-medium text-base py-3.5 rounded-lg disabled:opacity-60"
            >
              {loading ? 'Sending...' : 'Send reset link'}
            </button>

            <p className="text-ink-70 dark:text-gray-400 text-base text-center mt-5">
              <Link to="/login" className="text-violet font-medium">Back to login</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default ForgotPassword;
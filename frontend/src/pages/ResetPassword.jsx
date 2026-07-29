import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { resetPassword } from '../api/passwordReset';

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(token, password);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'This reset link is invalid or has expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper dark:bg-ink flex items-center justify-center px-4">
      <div className="bg-white dark:bg-[#211F2D] rounded-xl p-8 w-full max-w-sm">
        {success ? (
          <>
            <h1 className="font-display text-2xl text-ink dark:text-paper mb-2">Password reset!</h1>
            <p className="text-ink-70 dark:text-gray-400 text-base">Redirecting you to login...</p>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <h1 className="font-display text-2xl text-ink dark:text-paper mb-6">Set a new password</h1>

            {error && (
              <div className="mb-4">
                <p className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-base rounded-lg px-4 py-3">{error}</p>
                {error.includes('invalid') && (
                  <Link to="/forgot-password" className="text-violet text-sm font-medium block mt-2">
                    Request a new link →
                  </Link>
                )}
              </div>
            )}

            <input
              type="password"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 mb-3 text-base"
              required
              minLength={6}
            />
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 mb-5 text-base"
              required
              minLength={6}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-coral text-[#4A1B0C] font-medium text-base py-3.5 rounded-lg disabled:opacity-60"
            >
              {loading ? 'Resetting...' : 'Reset password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ResetPassword;
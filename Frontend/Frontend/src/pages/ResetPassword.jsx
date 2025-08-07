import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setMessage('Invalid reset link. Please request a new password reset.');
      setIsSuccess(false);
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setMessage('Passwords do not match');
      setIsSuccess(false);
      return;
    }

    if (password.length < 8) {
      setMessage('Password must be at least 8 characters long');
      setIsSuccess(false);
      return;
    }

    setIsSubmitting(true);
    setMessage('');

    try {
      const response = await fetch('http://localhost:8085/tricto/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resetToken: token,
          newPassword: password,
        }),
      });

      if (response.ok) {
        setMessage('Password reset successfully! Redirecting to login...');
        setIsSuccess(true);
        setTimeout(() => {
          navigate('/auth');
        }, 2000);
      } else {
        const errorData = await response.json();
        setMessage(errorData.message || 'Failed to reset password');
        setIsSuccess(false);
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setIsSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <section className="min-h-screen bg-white flex justify-center items-center px-4">
        <div className="max-w-md w-full shadow-xl rounded-xl p-8 border border-gray-200">
          <h2 className="text-3xl font-palanquin font-bold text-center mb-6 text-coral-red">
            Invalid Reset Link
          </h2>
          <p className="text-center text-gray-600 mb-6">{message}</p>
          <button
            onClick={() => navigate('/auth')}
            className="w-full bg-coral-red text-white py-3 rounded-lg font-semibold hover:opacity-80 transition-opacity"
          >
            Go to Login
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-white flex justify-center items-center px-4">
      <div className="max-w-md w-full shadow-xl rounded-xl p-8 border border-gray-200">
        <h2 className="text-3xl font-palanquin font-bold text-center mb-6 text-coral-red">
          Reset Password
        </h2>
        
        {message && (
          <div className={`mb-4 p-3 rounded-lg text-center ${
            isSuccess ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 font-montserrat">
          <input
            type="password"
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-red"
          />
          
          <input
            type="password"
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-red"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-coral-red text-white py-3 rounded-lg font-semibold hover:opacity-80 transition-opacity disabled:opacity-50"
          >
            {isSubmitting ? 'Resetting Password...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </section>
  );
};

export default ResetPassword; 
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login, signup } from '../slices/authSlice';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [forgotPasswordMessage, setForgotPasswordMessage] = useState('');
  const [isForgotPasswordSubmitting, setIsForgotPasswordSubmitting] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector(state => state.auth);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const form = new FormData(e.target);
    const credentials = Object.fromEntries(form.entries());
    
    try {
      if (isLogin) {
        const result = await dispatch(login(credentials)).unwrap();
        if (result) {
          setShowSuccessPopup(true);
          setTimeout(() => {
            setShowSuccessPopup(false);
            navigate('/');
          }, 2000);
        }
      } else {
        const result = await dispatch(signup(credentials)).unwrap();
        if (result) {
          setShowSuccessPopup(true);
          setTimeout(() => {
            setShowSuccessPopup(false);
            navigate('/');
          }, 2000);
        }
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setIsForgotPasswordSubmitting(true);
    setForgotPasswordMessage('');

    try {
      const response = await fetch('http://localhost:8085/tricto/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: forgotPasswordEmail,
        }),
      });

      if (response.ok) {
        setForgotPasswordMessage('Password reset email sent! Check your inbox.');
      } else {
        const errorData = await response.json();
        setForgotPasswordMessage(errorData.message || 'Failed to send reset email');
      }
    } catch (error) {
      setForgotPasswordMessage('An error occurred. Please try again.');
    } finally {
      setIsForgotPasswordSubmitting(false);
    }
  };

  if (showForgotPassword) {
    return (
      <section className="min-h-screen bg-white flex justify-center items-center px-4">
        <div className="max-w-md w-full shadow-xl rounded-xl p-8 border border-gray-200">
          <h2 className="text-3xl font-palanquin font-bold text-center mb-6 text-coral-red">
            Forgot Password
          </h2>
          
          {forgotPasswordMessage && (
            <div className={`mb-4 p-3 rounded-lg text-center ${
              forgotPasswordMessage.includes('sent') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {forgotPasswordMessage}
            </div>
          )}

          <form onSubmit={handleForgotPassword} className="flex flex-col gap-4 font-montserrat">
            <input
              type="email"
              placeholder="Enter your email"
              value={forgotPasswordEmail}
              onChange={(e) => setForgotPasswordEmail(e.target.value)}
              required
              className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-red"
            />

            <button
              type="submit"
              disabled={isForgotPasswordSubmitting}
              className="bg-coral-red text-white py-3 rounded-lg font-semibold hover:opacity-80 transition-opacity disabled:opacity-50"
            >
              {isForgotPasswordSubmitting ? 'Sending...' : 'Send Reset Email'}
            </button>
          </form>

          <button
            onClick={() => setShowForgotPassword(false)}
            className="mt-4 w-full text-coral-red font-semibold hover:opacity-80 transition-opacity"
          >
            Back to Login
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-white flex justify-center items-center px-4">
      <div className="max-w-md w-full shadow-xl rounded-xl p-8 border border-gray-200">
        <h2 className="text-3xl font-palanquin font-bold text-center mb-6 text-coral-red">
          {isLogin ? 'Login' : 'Create Account'}
        </h2>

        <div className="flex justify-center mb-6">
          <button
            onClick={() => setIsLogin(true)}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
              isLogin ? 'border-coral-red text-coral-red' : 'border-transparent text-gray-400'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
              !isLogin ? 'border-coral-red text-coral-red' : 'border-transparent text-gray-400'
            }`}
          >
            Signup
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 font-montserrat">
          {!isLogin && (
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              required
              className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-red"
            />
          )}

          <input
            type="email"
            name="email"
            placeholder="Email"
            required
            className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-red"
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            required
            className="px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-red"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-4 bg-coral-red text-white py-3 rounded-full hover:bg-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Loading...' : (isLogin ? 'Login' : 'Sign Up')}
          </button>
        </form>

        {auth.error && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {auth.error}
          </div>
        )}

        {showSuccessPopup && (
          <div className="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-center">
            ✅ Registration successful! Redirecting to login...
          </div>
        )}

        {isLogin && (
          <div className="mt-4 text-center">
            <button 
              onClick={() => setShowForgotPassword(true)}
              className="text-coral-red font-semibold text-sm hover:opacity-80 transition-opacity"
            >
              Forgot Password?
            </button>
            <p className="mt-2 text-sm text-slate-gray">
              Don't have an account?{' '}
              <button onClick={() => setIsLogin(false)} className="text-coral-red font-semibold">
                Sign Up
              </button>
            </p>
          </div>
        )}

        {!isLogin && (
          <p className="mt-4 text-center text-sm text-slate-gray">
            Already have an account?{' '}
            <button onClick={() => setIsLogin(true)} className="text-coral-red font-semibold">
              Login
            </button>
          </p>
        )}
      </div>
    </section>
  );
};

export default Auth;

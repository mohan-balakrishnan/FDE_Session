import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthHeader from '../components/auth/AuthHeader';
import SignInForm from '../components/auth/SignInForm';
import { useAuth } from '../contexts/AuthContext';

const SignInPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const justRegistered = Boolean((location.state as { registered?: boolean } | null)?.registered);
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async (formData: any) => {
    try {
      setError(null);
      await login(formData.email, formData.password, formData.rememberMe);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center py-12 px-4">
      <div className="max-w-[480px] w-full">
        {/* Logo */}
        <AuthHeader />

        {/* Sign In Card */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 shadow-xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="font-syne font-bold text-3xl text-[#193855] mb-2">
              Welcome Back
            </h1>
            <p className="font-manrope font-extralight text-sm text-[#4B5563]">
              Sign in to access your account
            </p>
          </div>

          {justRegistered && !error && (
            <div role="status" className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 mb-4">
              <p className="font-manrope text-sm text-emerald-700">Account created. Sign in with your new credentials.</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <p className="font-manrope text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Form */}
          <SignInForm onSubmit={handleSignIn} />

          {/* Sign Up Link */}
          <p className="text-center font-manrope font-extralight text-sm text-[#64748B] mt-6">
            Don't have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold text-[#15C872] hover:text-[#0FA85E] transition-[color]"
            >
              Sign Up
            </Link>
          </p>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-manrope font-medium text-sm text-[#64748B] hover:text-[#15C872] transition-[color]"
          >
            <span className="material-icons text-base">arrow_back</span>
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignInPage;
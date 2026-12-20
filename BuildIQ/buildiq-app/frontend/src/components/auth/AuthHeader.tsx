import React from 'react';
import { Link } from 'react-router-dom';

const AuthHeader: React.FC = () => {
  return (
    <Link to="/" className="flex items-center justify-center gap-3 mb-8">
      <img src="/logo.png" alt="" width="40" height="40" className="w-10 h-10 rounded-lg" />
      <span className="font-fraunces text-3xl font-bold text-[#193855]">BuildIQ</span>
    </Link>
  );
};

export default AuthHeader;
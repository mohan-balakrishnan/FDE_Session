import React from 'react';
import { Link } from 'react-router-dom';
import texture from '../../images/Abstract architectural texture with light and shadow.png';

const CTASection: React.FC = () => {
  return (
    <section className="bg-gradient-to-br from-[#193855] via-[#193855] to-[#0b7a45] py-28 relative overflow-hidden">
      {/* Background Pattern */}
        <img
          src={texture}
          alt=""
          loading="lazy"
          decoding="async"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-30"
        />
        <div className="absolute top-0 left-1/4 w-96"/>

      <div className="max-w-[1280px] mx-auto px-8 text-center relative z-10">
        <h2 className="font-fraunces text-4xl md:text-5xl text-white mb-6">
          Ready to Find Your Dream Home?
        </h2>
        <p className="font-manrope font-light text-xl text-white/90 mb-10 max-w-[680px] mx-auto">
          Join thousands of satisfied homeowners who found their perfect property with BuildIQ's AI-powered platform.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-stretch sm:items-center max-w-xs sm:max-w-none mx-auto">
          <Link to="/signup" className="bg-white text-[#193855] font-manrope font-bold text-lg px-10 py-4 rounded-xl shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1)] hover:shadow-2xl transition-all inline-block">
            Get Started
          </Link>
          <Link to="/contact" className="border-2 border-white text-white font-manrope font-bold text-lg px-10 py-4 rounded-xl hover:bg-white hover:text-[#193855] transition-all inline-block text-center">
            Schedule a Demo
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CTASection;

import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import happyHomeowner1 from '../../images/Happy Homeowners_1.jpg';
import happyHomeowner2 from '../../images/Happy Homeowners_2.jpg';
import happyHomeowner3 from '../../images/Team section.jpg';
import rightFeatureCard from '../../images/Right side feature card.jpg';

const HeroSection: React.FC = () => {
  const propertyImages = [
    happyHomeowner1,
    happyHomeowner2,
    happyHomeowner3,
    rightFeatureCard, 
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" as const }
    }
  };

  return (
    <section className="relative bg-gradient-to-b from-[#EEF8F2] via-[#F6FBF8] to-[#F8FAFC] pt-16 pb-36 overflow-hidden">
      {/* Soft background shapes */}
      <div className="absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full bg-[rgba(21,200,114,0.14)] blur-[90px]" aria-hidden="true" />
      <div className="absolute top-1/2 -left-32 w-[420px] h-[420px] rounded-full bg-[rgba(25,56,85,0.08)] blur-[90px]" aria-hidden="true" />
      <div
        className="absolute inset-0 opacity-[0.35]"
        aria-hidden="true"
        style={{ backgroundImage: 'radial-gradient(rgba(25,56,85,0.12) 1px, transparent 1px)', backgroundSize: '28px 28px', maskImage: 'linear-gradient(to bottom, black, transparent 80%)', WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 80%)' }}
      />

      <div className="max-w-[1280px] mx-auto px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-14 items-center">
          {/* Left Content */}
          <motion.div variants={containerVariants} initial="hidden" animate="visible">
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2.5 bg-white border border-[rgba(21,200,114,0.3)] rounded-full pl-2 pr-4 py-1.5 mb-8 shadow-sm">
              <span className="bg-[#15C872] text-white font-semibold text-[11px] uppercase tracking-wider rounded-full px-2.5 py-1">New</span>
              <span className="font-medium text-sm text-[#193855]">AI-powered property search</span>
            </motion.div>

            <motion.h1 data-speakable variants={itemVariants} className="text-[44px] sm:text-[56px] lg:text-[66px] leading-[1.05] text-[#193855] mb-6">
              Find a home that<br />
              <span className="bg-gradient-to-r from-[#15C872] to-[#0b9f5a] bg-clip-text text-transparent">fits your life</span>,<br />
              not just your budget
            </motion.h1>

            <motion.p data-speakable variants={itemVariants} className="text-lg leading-8 text-[#4b5563] mb-9 max-w-[600px]">
              Find flats, villas, and apartments in Kochi, Lucknow, Indore, Jaipur, and Chandigarh.
              BuildIQ uses AI-powered search and live market analysis to match you with the right property.
            </motion.p>

            {/* Quick search card */}
            <motion.form
              variants={itemVariants}
              action="/properties"
              method="get"
              className="bg-white rounded-2xl p-2 pl-5 flex flex-col sm:flex-row sm:items-center gap-2 shadow-[0_20px_40px_-15px_rgba(25,56,85,0.25)] border border-[#e5e7eb] max-w-[600px] mb-8"
              role="search"
              aria-label="Search properties"
            >
              <span className="material-icons text-[#15C872] hidden sm:block" aria-hidden="true">search</span>
              <input
                name="location"
                type="text"
                placeholder="Search by city or neighbourhood"
                aria-label="City or neighbourhood"
                className="flex-1 bg-transparent outline-none text-[#193855] placeholder:text-[#9ca3af] text-base py-3"
              />
              <button type="submit" className="bg-[#15C872] hover:bg-[#0FA85E] text-white font-semibold px-7 py-3.5 rounded-xl transition-colors">
                Search
              </button>
            </motion.form>

            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link to="/ai-hub" className="inline-flex items-center gap-2 font-semibold text-[#193855] hover:text-[#15C872] transition-colors">
                <span className="material-icons text-xl text-[#15C872]" aria-hidden="true">smart_toy</span>
                {import.meta.env.PROD ? 'AI Property Hub' : 'Try AI Search'}
                <span className="material-icons text-base" aria-hidden="true">arrow_forward</span>
              </Link>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {propertyImages.slice(0, 3).map((src, i) => (
                    <img key={i} src={src} alt="" className="w-9 h-9 rounded-full border-2 border-white object-cover" />
                  ))}
                </div>
                <span className="text-sm text-[#6b7280]">Join 2,000+ happy homeowners</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right - Featured Property Card */}
          <div className="relative lg:pl-6">
            <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[rgba(21,200,114,0.35)] to-[rgba(25,56,85,0.25)] blur-2xl opacity-60" aria-hidden="true" />
            <div className="relative rounded-[1.75rem] overflow-hidden shadow-[0_35px_70px_-20px_rgba(25,56,85,0.45)] border-4 border-white">
              <div className="relative h-[460px] sm:h-[560px]">
                <img src={propertyImages[3]} alt="Villa Serenity" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(25,56,85,0.55)] via-transparent to-transparent" />
                <div className="absolute top-5 left-5 bg-white/95 backdrop-blur rounded-full px-3.5 py-1.5 flex items-center gap-2 shadow">
                  <span className="w-2 h-2 rounded-full bg-[#15C872]" />
                  <span className="font-semibold text-xs text-[#193855]">AI match 98%</span>
                </div>
                <div className="absolute bottom-5 left-5 right-5 bg-white rounded-2xl p-5 shadow-xl">
                  <div className="flex justify-between items-start gap-3 mb-3">
                    <div>
                      <h3 className="font-semibold text-lg text-[#193855] leading-tight">Villa Serenity</h3>
                      <p className="text-xs text-[#6b7280] flex items-center gap-1 mt-1">
                        <span className="material-icons text-sm text-[#15C872]" aria-hidden="true">place</span>
                        Udaipur, Rajasthan
                      </p>
                    </div>
                    <span className="font-bold text-lg text-[#15C872] whitespace-nowrap">₹4.25 Cr</span>
                  </div>
                  <div className="border-t border-[#eef0f2] pt-3 flex items-center gap-5 text-[#4b5563] text-sm">
                    <span className="flex items-center gap-1.5"><span className="material-icons text-base" aria-hidden="true">bed</span>4 Beds</span>
                    <span className="flex items-center gap-1.5"><span className="material-icons text-base" aria-hidden="true">shower</span>3 Baths</span>
                    <span className="flex items-center gap-1.5"><span className="material-icons text-base" aria-hidden="true">square_foot</span>3,400 sqft</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

import React from 'react';
import mainAboutImage from '../../images/Main about image.jpg';

const AboutHeroSection: React.FC = () => {
  return (
    <section className="relative bg-gradient-to-br from-[#193855] via-[#193855] to-[#0b7a45] min-h-[480px] overflow-hidden">
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-20 mix-blend-overlay"
        style={{ 
          backgroundImage: `url('${mainAboutImage}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }} 
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-transparent" />

      {/* Content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center max-w-[702px] px-8">
          <h1 className="font-fraunces text-[56px] leading-[61.6px] text-[#F1F5F9] mb-6">
            Redefining Real Estate with<br />
            <span className="text-[#3DDC91]">Intelligence & Elegance</span>
          </h1>
          
          {/* Divider */}
          <div className="w-24 h-px bg-[rgba(242,239,233,0.4)] mx-auto mb-8" />
          
          <p data-speakable className="font-manrope font-extralight text-lg text-[rgba(242,239,233,0.9)] tracking-wide">
            BuildIQ is an AI-powered real estate platform serving homebuyers and sellers across Kochi, Lucknow, Indore, Jaipur, and Chandigarh — where data-driven precision meets the art of living.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AboutHeroSection;
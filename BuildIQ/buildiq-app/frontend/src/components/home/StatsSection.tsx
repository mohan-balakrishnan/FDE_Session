import React from 'react';

const stats = [
  { value: '2,450+', label: 'Properties Sold', icon: 'home_work' },
  { value: '98%', label: 'Client Satisfaction', icon: 'sentiment_satisfied' },
  { value: '150+', label: 'Cities Covered', icon: 'location_city' },
  { value: '₹1,200 Cr+', label: 'Market Value', icon: 'trending_up' },
];

const StatsSection: React.FC = () => {
  return (
    <section className="relative -mt-16 z-20 px-4 sm:px-8">
      <div className="max-w-[1180px] mx-auto bg-[#193855] rounded-3xl shadow-[0_30px_60px_-20px_rgba(25,56,85,0.55)] px-6 py-10 md:px-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-8 lg:divide-x lg:divide-white/10">
          {stats.map((s) => (
            <div key={s.label} className="text-center px-4">
              <span className="material-icons text-[#15C872] text-3xl mb-2" aria-hidden="true">{s.icon}</span>
              <div className="font-bold text-2xl sm:text-3xl md:text-4xl text-white mb-1 tracking-tight">{s.value}</div>
              <div className="font-medium text-xs md:text-sm text-white/60 uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;

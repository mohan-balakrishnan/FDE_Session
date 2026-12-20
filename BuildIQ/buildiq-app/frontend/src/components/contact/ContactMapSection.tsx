import React from 'react';

// Office location shown on the map. Update to the real office address when available.
const OFFICE_QUERY = 'Connaught Place, New Delhi, India';
const EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(OFFICE_QUERY)}&z=13&output=embed`;
const DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(OFFICE_QUERY)}`;

const ContactMapSection: React.FC = () => {
  return (
    <section className="bg-[#F1F5F9] py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="relative h-[340px] md:h-[400px] rounded-2xl overflow-hidden border border-[#E2E8F0] bg-gray-100 shadow-sm">
          <iframe
            src={EMBED_URL}
            title="BuildIQ office location map"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
          <a
            href={DIRECTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute left-4 bottom-4 bg-white shadow-xl rounded-xl px-5 py-3 flex items-center gap-3 hover:shadow-2xl transition-shadow group max-w-[calc(100%-2rem)]"
          >
            <span className="material-icons text-2xl text-[#15C872]" aria-hidden="true">location_on</span>
            <span className="text-left">
              <span className="block font-semibold text-sm text-[#193855]">BuildIQ Office</span>
              <span className="block text-xs text-[#64748B]">Open in Google Maps</span>
            </span>
            <span className="material-icons text-[#15C872] group-hover:translate-x-0.5 transition-transform" aria-hidden="true">arrow_forward</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactMapSection;

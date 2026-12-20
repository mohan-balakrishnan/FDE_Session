import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { propertiesAPI } from '../../services/api';
import { formatPrice } from '../../utils/formatPrice';
import type { Property } from '../../pages/PropertiesPage';
import glassPavilion from '../../images/The Glass Pavilion.jpg';
import skylinePenthouse from '../../images/Skyline Penthouse.jpg';
import desertOasis from '../../images/Desert Oasis.jpg';
import coastalRetreat from '../../images/Coastal Retreat.jpg';

// Used only when a listing has no photo of its own.
const FALLBACK_IMAGES = [glassPavilion, skylinePenthouse, desertOasis, coastalRetreat];

// Bento layout: [large, small] over [small, large]
const SLOT_CLASSES = [
  'col-span-12 md:col-span-8',
  'col-span-12 md:col-span-4',
  'col-span-12 md:col-span-4',
  'col-span-12 md:col-span-8',
];

const CARD_LIMIT = 4;

function badgeFor(p: Property): string {
  if (p.availability === 'rent') return 'FOR RENT';
  if (p.availability === 'sale') return 'FOR SALE';
  return (p.availability || '').toUpperCase();
}

const ListingCard: React.FC<{ property: Property; index: number }> = ({ property, index }) => {
  const large = index === 0 || index === 3;
  const image = property.image?.[0] || FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
  const badge = badgeFor(property);

  return (
    <Link
      to={`/property/${property._id}`}
      aria-label={`${property.title}, ${property.location}, ${formatPrice(property.price)}`}
      className={`${SLOT_CLASSES[index]} group relative block rounded-2xl overflow-hidden shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#15C872]/60`}
    >
      <div className="relative h-[380px] md:h-[480px] bg-[#193855]">
        <img
          src={image}
          alt={property.title}
          loading={index === 0 ? 'eager' : 'lazy'}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

        {badge && (
          <span className="absolute top-5 left-5 bg-[#15C872] text-white font-semibold text-xs tracking-wide px-3 py-1 rounded-md">
            {badge}
          </span>
        )}

        <div className={`absolute bottom-0 left-0 right-0 ${large ? 'p-8' : 'p-6'}`}>
          <h3 className={`${large ? 'text-2xl md:text-3xl' : 'text-xl'} font-semibold text-white mb-1 line-clamp-2`}>
            {property.title}
          </h3>
          <p className="flex items-center gap-1 text-sm text-white/75 mb-4">
            <span className="material-icons text-base" aria-hidden="true">place</span>
            {property.location}
          </p>
          <div className="border-t border-white/20 pt-4 flex items-center justify-between gap-4">
            <span className="font-semibold text-white text-lg">{formatPrice(property.price)}</span>
            <div className="flex items-center gap-4 text-white/90 text-sm">
              {property.beds > 0 && (
                <span className="flex items-center gap-1.5">
                  <span className="material-icons text-base" aria-hidden="true">bed</span>
                  {property.beds} {property.beds === 1 ? 'Bed' : 'Beds'}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <span className="material-icons text-base" aria-hidden="true">square_foot</span>
                {property.sqft.toLocaleString('en-IN')} sqft
              </span>
              <span className="material-icons text-xl group-hover:translate-x-1 transition-transform" aria-hidden="true">arrow_forward</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

const SkeletonGrid: React.FC = () => (
  <div className="grid grid-cols-12 gap-6" aria-hidden="true">
    {SLOT_CLASSES.map((cls, i) => (
      <div key={i} className={`${cls} h-[380px] md:h-[480px] rounded-2xl bg-slate-200 animate-pulse`} />
    ))}
  </div>
);

const CuratedListingsSection: React.FC = () => {
  const [listings, setListings] = useState<Property[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    setListings(null);
    (async () => {
      try {
        // Newest first; fetch a few extra so sold/rented listings can be skipped.
        const { data } = await propertiesAPI.getAll({ sort: 'newest', limit: 12 }, controller.signal);
        if (controller.signal.aborted) return;
        const open = (data.property as Property[]).filter((p) => !['sold', 'rented'].includes(p.marketStatus || ''));
        setListings(open.slice(0, CARD_LIMIT));
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    })();
    return () => controller.abort();
  }, [attempt]);

  return (
    <section className="bg-[#F8FAFC] py-24 relative overflow-hidden" aria-labelledby="curated-listings-heading">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-wrap justify-between items-end gap-4 mb-12">
          <div>
            <div className="text-sm text-[#15C872] font-medium uppercase tracking-widest mb-3">Latest Listings</div>
            <h2 id="curated-listings-heading" className="text-4xl md:text-5xl text-[#193855]">Curated Listings</h2>
          </div>

          <Link to="/properties" className="flex items-center gap-2 font-semibold text-[#15C872] hover:gap-4 transition-all">
            View All Properties
            <span className="material-icons text-sm" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>

        {listings === null && !error && <SkeletonGrid />}

        {error && (
          <div role="alert" className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center">
            <p className="text-[#4b5563] mb-4">We couldn’t load the latest listings right now.</p>
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="bg-[#15C872] hover:bg-[#0FA85E] text-white font-semibold px-6 py-2.5 rounded-xl transition-colors"
            >
              Try again
            </button>
          </div>
        )}

        {listings && listings.length === 0 && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center">
            <p className="text-[#4b5563]">New listings are on the way. Check back soon.</p>
          </div>
        )}

        {listings && listings.length > 0 && (
          <div className="grid grid-cols-12 gap-6">
            {listings.map((property, index) => (
              <ListingCard key={property._id} property={property} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default CuratedListingsSection;

import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';

interface PropertyCardProps {
  id: string;
  image: string;
  name: string;
  price: string;
  location: string;
  beds: number;
  baths: number;
  sqft: number;
  pricePerSqft?: number | null;
  badge?: string;
  tags?: string[];
}

const badgeColor: Record<string, string> = {
  'FOR RENT': 'bg-[#193855]',
  'SOLD': 'bg-[#6B7280]',
  'HOT': 'bg-[#15C872]',
};

const PropertyCard: React.FC<PropertyCardProps> = ({
  id, image, name, price, location, beds, baths, sqft, pricePerSqft, badge, tags = []
}) => {

  return (
    <Link to={`/property/${id}`} className="group block h-full outline-none focus-visible:ring-2 focus-visible:ring-[#15C872] rounded-2xl">
      <article className="h-full flex flex-col bg-white rounded-2xl overflow-hidden border border-[#eef0f2] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_18px_40px_-12px_rgba(25,56,85,0.25)] hover:-translate-y-1 transition-all duration-300">

        {/* ── Image ──────────────────────────────────────── */}
        <div className="relative aspect-[4/3] overflow-hidden bg-[#E2E8F0]">
          <img
            src={image}
            alt={name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            style={{ outline: '1px solid rgba(0,0,0,0.08)', outlineOffset: '-1px' }}
          />

          {/* Dark gradient — price lives here */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

          {/* Badge */}
          {badge && (
            <div className={`absolute top-3 left-3 px-2.5 py-1 rounded-md font-space-mono text-[10px] font-bold text-white tracking-wider ${badgeColor[badge] ?? 'bg-[#10B981]'}`}>
              {badge}
            </div>
          )}

          {/* Price overlay — bottom of image */}
          <div className="absolute bottom-0 left-0 right-0 px-4 pb-4 pt-8">
            <p className="font-fraunces text-2xl font-bold text-white leading-none tabular-nums">
              {price}
            </p>
          </div>
        </div>

        {/* ── Content ────────────────────────────────────── */}
        <div className="px-4 py-4 flex-1 flex flex-col">
          {/* Name */}
          <h3 className="font-fraunces text-base font-semibold text-[#193855] leading-snug mb-1.5 text-wrap-balance line-clamp-2">
            {name}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1 mb-3">
            <MapPin className="w-3.5 h-3.5 text-[#15C872] shrink-0" aria-hidden />
            <span className="font-manrope text-xs text-[#6B7280] truncate">{location}</span>
          </div>

          {/* Specs — dot-separated, no icons */}
          <div className="flex items-center gap-1.5 font-manrope text-xs text-[#6B7280] tabular-nums">
            <span>{beds} {beds === 1 ? 'Bed' : 'Beds'}</span>
            <span className="text-[#CBD5E1]">·</span>
            <span>{baths} {baths === 1 ? 'Bath' : 'Baths'}</span>
            <span className="text-[#CBD5E1]">·</span>
            <span>{sqft.toLocaleString()} sqft</span>
          </div>

          {/* Price per square foot — computed by the API */}
          {pricePerSqft ? (
            <p className="mt-1.5 font-manrope text-xs font-semibold text-[#15C872] tabular-nums">
              ₹{pricePerSqft.toLocaleString('en-IN')} / sqft
            </p>
          ) : null}

          {/* Type tag — only first tag, subtle */}
          {tags[0] && (
            <div className="mt-auto pt-3">
              <span className="inline-block font-manrope text-[10px] uppercase tracking-wider text-[#9CA3AF] border border-[#E2E8F0] rounded px-2 py-0.5">
                {tags[0]}
              </span>
            </div>
          )}
        </div>
      </article>
    </Link>
  );
};

export default PropertyCard;

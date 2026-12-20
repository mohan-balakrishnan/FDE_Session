import React from 'react';
import { MapPin, ExternalLink } from 'lucide-react';

interface PropertyLocationProps {
  address?: string;
  city?: string;
  state?: string;
  zipcode?: string;
  location?: string;
  propertyName?: string;
  googleMapLink?: string;
}

/**
 * Extract an embeddable Google Maps URL from various link formats.
 * Supports:
 *  - https://www.google.com/maps/embed?... (already embeddable)
 *  - https://maps.google.com/... or https://www.google.com/maps/...
 *  - https://maps.app.goo.gl/... (short links)
 *  - https://goo.gl/maps/...
 */
function getEmbedUrl(link: string): string | null {
  if (!link || !link.trim()) return null;
  const trimmed = link.trim();

  // Already an embed URL
  if (trimmed.includes('/maps/embed')) return trimmed;

  // /maps/place/<name>/ links: query by the place name
  const placeMatch = trimmed.match(/\/maps\/place\/([^/@]+)/);
  if (placeMatch) {
    const query = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
  }

  // For @lat,lng format
  const coordMatch = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (coordMatch) {
    return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&output=embed`;
  }

  // For q= parameter
  const qMatch = trimmed.match(/[?&]q=([^&]+)/);
  if (qMatch) {
    return `https://maps.google.com/maps?q=${qMatch[1]}&output=embed`;
  }

  // Short links (goo.gl / maps.app.goo.gl) cannot be embedded: caller falls back to the address text
  return null;
}

/** Embeddable map for a plain address / area name. */
const addressEmbedUrl = (text: string) => `https://maps.google.com/maps?q=${encodeURIComponent(text)}&z=14&output=embed`;
const addressSearchUrl = (text: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`;

const PropertyLocation: React.FC<PropertyLocationProps> = ({ address, city, state, zipcode, location, propertyName, googleMapLink }) => {
  const displayTitle = city || location?.split(',').pop()?.trim() || 'Location';
  const displayAddress = address
    ? `${address}, ${city}, ${state} ${zipcode}`
    : location || '';

  const searchText = (displayAddress || location || city || '').trim();
  const embedUrl = getEmbedUrl(googleMapLink || '') ?? (searchText ? addressEmbedUrl(searchText) : null);
  const openUrl = googleMapLink || (searchText ? addressSearchUrl(searchText) : '');
  const hasMap = !!embedUrl;
  
  return (
    <div className="mb-0">
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-1 h-6 bg-[#15C872] rounded-full" />
        <h2 className="font-syne text-2xl text-[#0F172A]">
          Location
        </h2>
      </div>

      {/* Address Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-[rgba(21,200,114,0.1)] rounded-full flex items-center justify-center flex-shrink-0">
            <MapPin className="w-5 h-5 text-[#15C872]" />
          </div>
          <div className="flex-1">
            <h3 className="font-manrope font-medium text-base text-[#0F172A] mb-1">
              {displayTitle}
            </h3>
            <p className="font-manrope font-extralight text-sm text-[#64748B] leading-relaxed">
              {displayAddress}
            </p>
          </div>
          {openUrl && (
            <a
              href={openUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#15C872] hover:text-[#0FA85E] font-manrope text-sm font-medium shrink-0 transition-[color]"
            >
              Open in Maps
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>

      {/* Map / Placeholder */}
      <div className="relative aspect-[690/280] rounded-xl overflow-hidden border border-[#E2E8F0] bg-gray-100">
        {hasMap ? (
          <iframe
            src={embedUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title={`Map — ${propertyName || displayTitle}`}
            className="absolute inset-0 w-full h-full"
          />
        ) : (
          /* Placeholder when no map link */
          <div className="absolute inset-0 bg-gradient-to-br from-[#F1F5F9] to-[#E2E8F0] flex flex-col items-center justify-center gap-3">
            <div className="w-16 h-16 bg-white/80 rounded-full flex items-center justify-center shadow-sm">
              <MapPin className="w-8 h-8 text-[#15C872]/60" />
            </div>
            <p className="font-manrope text-sm text-[#64748B]">
              Map not available for this property
            </p>
            <p className="font-manrope text-xs text-[#94A3B8]">
              Contact us for directions
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyLocation;
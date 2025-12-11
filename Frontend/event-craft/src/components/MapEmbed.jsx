// import React from "react";

// export default function MapEmbed({ lat, lng, height = 220 }) {
//   if (lat == null || lng == null) {
//     return (
//       <div className="flex items-center justify-center text-gray-500" style={{ height }}>
//         No location
//       </div>
//     );
//   }
//   const delta = 0.02;
//   const left = lng - delta;
//   const right = lng + delta;
//   const top = lat + delta;
//   const bottom = lat - delta;
//   const src = `https://www.openstreetmap.org/export/embed.html?bbox=${left},${bottom},${right},${top}&layer=mapnik&marker=${lat},${lng}`;

//   return (
//     <iframe
//       title="map"
//       src={src}
//       className="w-full"
//       style={{ height, border: 0 }}
//       loading="lazy"
//     />
//   );
// }


import React from "react";
import { ExternalLink } from "lucide-react";

export default function MapEmbed({ lat, lng, height = 220 }) {
  if (lat == null || lng == null) {
    return (
      <div className="flex items-center justify-center bg-gray-100 text-gray-500 rounded-md" style={{ height }}>
        No location data available
      </div>
    );
  }

  // OpenStreetMap Bounding Box Logic
  const delta = 0.02;
  const left = lng - delta;
  const right = lng + delta;
  const top = lat + delta;
  const bottom = lat - delta;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${left},${bottom},${right},${top}&layer=mapnik&marker=${lat},${lng}`;

  // Google Maps Direct Link
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  return (
    <div className="relative w-full rounded-md overflow-hidden bg-gray-100" style={{ height }}>
      {/* The Map Frame */}
      <iframe
        title="map"
        src={src}
        className="w-full h-full"
        style={{ border: 0 }}
        loading="lazy"
      />

      {/* Floating 'Open in Google Maps' Button */}
      <a
        href={googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-3 right-3 z-10 flex items-center gap-2 px-3 py-1.5 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-md text-xs font-semibold text-gray-700 hover:text-emerald-600 hover:border-emerald-200 transition-all transform hover:scale-105"
      >
        <span>Open Map</span>
        <ExternalLink className="w-3 h-3" />
      </a>
    </div>
  );
}
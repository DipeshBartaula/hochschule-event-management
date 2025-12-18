import React, { useEffect, useState } from 'react'
import BannerImage from '../assets/hero-bg.png'
import apiService from '../services/api';

export default function Banner({ onDiscoverEvents }) {
  const [bannerData, setBannerData] = useState(null);

  useEffect(() => {
    const fetchBanner = async () => {
      try {
        const events = await apiService.getBannerEvents();
        if (events && events.length > 0) {
          setBannerData(events[0]);
        }
      } catch (err) {
        console.error("Failed to fetch banner", err);
      }
    };
    fetchBanner();
  }, []);

  const handleDiscoverEvents = () => {
    if (onDiscoverEvents) onDiscoverEvents();
  };

  const title = bannerData?.eventName || "EventCraft";
  const description = bannerData?.eventDescription || "Your Hochschule Fulda campus, your events, your community.";
  const image = bannerData?.eventThumbnail || BannerImage;
  return (
    <section className="w-full px-4 py-8 md:py-12">
      <div className="mx-auto max-w-6xl rounded-[40px] md:rounded-[48px] border border-emerald-100 bg-emerald-900 text-white shadow-xl overflow-hidden relative">
        {/* Parallax Background */}
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${image})`,
            backgroundAttachment: 'fixed',
            backgroundPosition: 'center',
            backgroundSize: 'cover'
          }}
        />

        {/* Overlay for readability - Soothing gradient */}
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-emerald-900/90 via-emerald-900/60 to-transparent" />

        <div className="relative z-10 px-6 py-16 md:px-16 md:py-24 flex flex-col items-start gap-4 md:gap-6">
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight text-white drop-shadow-sm">
            {title}
          </h1>
          <p className="max-w-2xl text-sm md:text-lg font-medium text-emerald-50/90 leading-relaxed">
            {description}
          </p>
          <p className="max-w-xl text-sm md:text-base text-emerald-100/80 leading-relaxed">
            Discover, plan, and share everything happening around Hochschule Fulda. EventCraft
            makes it easy to stay connected and find your next meaningful experience.
          </p>
          <button
            className="mt-4 inline-flex cursor-pointer items-center rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-8 py-3 text-sm md:text-base font-semibold text-white shadow-lg hover:bg-white hover:text-emerald-900 transition-all duration-300 transform hover:-translate-y-1"
            onClick={handleDiscoverEvents}
          >
            Discover Events
          </button>
        </div>
      </div>
    </section>
  );
}

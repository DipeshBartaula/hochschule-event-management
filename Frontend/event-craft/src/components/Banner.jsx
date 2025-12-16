import React, { useState, useEffect } from 'react'
import BannerImage from '../assets/banner.jpg'
import api from '../lib/api'
export default function Banner({ onDiscoverEvents }) {
  const [bannerEvent, setBannerEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchBannerData = async () => {
      try {
        const response = await api.get("/home/banner_events"); //await fetch('http://localhost:8080/home/banner_events');
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        if (data && data.length > 0) {
          setBannerEvent(data[0]);
        }
      } catch (error) {
        console.log("Using default banner (Backend might be offline):", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBannerData();
  }, []);
  const handleDiscoverEvents = () => {
    if (onDiscoverEvents) onDiscoverEvents();
  };
  const title = bannerEvent?.eventName || "EventCraft";
  const description = bannerEvent?.shortDescription || "Your Hochschule Fulda campus, your events, your community.";
  const image = bannerEvent?.eventThumbnail || BannerImage;
  return (
    <section className="w-full px-4 py-8 md:py-12">
      <div className="mx-auto max-w-6xl rounded-[40px] md:rounded-[48px] border border-emerald-100 bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500 text-white shadow-sm overflow-hidden relative">
        <div className="absolute inset-0 z-0 opacity-20">
          <img src={image} alt={title} className="w-full h-full object-cover" />
        </div>
        <div className="relative z-10 px-6 py-10 md:px-16 md:py-16 flex flex-col items-start gap-4 md:gap-6">
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
            {title}
          </h1>
          <p className="max-w-2xl text-sm md:text-lg font-medium text-emerald-50">
            {description}
          </p>
          <p className="max-w-3xl text-sm md:text-base text-emerald-50/90">
            Discover, plan, and share everything happening around Hochschule Fulda in one place – from
            lectures and workshops to cultural nights, student clubs, and sports events. EventCraft
            makes it easy for students, staff, and alumni to stay connected, find their next experience,
            and help create a more vibrant, welcoming campus life.
          </p>
          <button
            className="mt-2 inline-flex cursor-pointer items-center rounded-full bg-white px-6 py-2 text-sm md:text-base font-semibold text-emerald-600 shadow-md hover:bg-emerald-50 transition"
            onClick={handleDiscoverEvents}
          >
            Discover Events
          </button>
        </div>
      </div>
    </section>
  );
}

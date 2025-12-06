import React, { use } from 'react'
import BannerImage from '../assets/banner.jpg'


export default function Banner({ onDiscoverEvents }) {

    const handleDiscoverEvents = () => {
    if (onDiscoverEvents) onDiscoverEvents();
  };

    return (
        <section className="w-full px-4 py-8 md:py-12">
  <div className="mx-auto max-w-6xl rounded-[40px] md:rounded-[48px] border border-emerald-100 bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500 text-white shadow-sm overflow-hidden">
    <div className="px-6 py-10 md:px-16 md:py-16 flex flex-col items-start gap-4 md:gap-6">
      <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
        EventCraft
      </h1>

      <p className="max-w-2xl text-sm md:text-lg font-medium text-emerald-50">
        Your Hochschule Fulda campus, your events, your community.
      </p>

      <p className="max-w-3xl text-sm md:text-base text-emerald-50/90">
        Discover, plan, and share everything happening around Hochschule Fulda in one place – from
        lectures and workshops to cultural nights, student clubs, and sports events. EventCraft
        makes it easy for students, staff, and alumni to stay connected, find their next experience,
        and help create a more vibrant, welcoming campus life.
      </p>

      <button
        className="mt-2 inline-flex items-center rounded-full bg-white px-6 py-2 text-sm md:text-base font-semibold text-emerald-600 shadow-md hover:bg-emerald-50 transition"
        onClick={handleDiscoverEvents}
      >
        Discover Events
      </button>
    </div>
  </div>
</section>


    );
}

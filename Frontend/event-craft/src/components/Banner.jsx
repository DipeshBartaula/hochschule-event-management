import React from 'react'
import BannerImage from '../assets/banner.jpg'

// Banner.jsx
// export default function Banner() {
//   return (
//     <section className="w-full px-4 py-6 md:py-6">
//       <div className="max-w-[100%] border border-gray-400 rounded-[40px] md:rounded-[48px] flex items-center justify-center bg-gray-100">
//         <img src={BannerImage} alt="Event Banner" className="w-full h-[40vw] rounded-[40px] md:rounded-[48px]" />
//       </div>
//     </section>
//   );
// }

// EventBanner.jsx
export default function Banner() {
    return (
        <section className="w-full px-4 py-8 md:py-12">
            <div className="mx-auto max-w-6xl rounded-[40px] md:rounded-[48px] border border-gray-200 bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 text-white overflow-hidden">
                {/* Inner content */}
                <div className="px-6 py-10 md:px-16 md:py-16 flex flex-col items-start md:items-start gap-4 md:gap-6">
                    <h1 className="text-3xl md:text-5xl font-extrabold leading-tight drop-shadow-sm">
                        EventCraft
                    </h1>

                    <p className="max-w-2xl text-sm md:text-lg font-medium drop-shadow-sm">
                        Your Hochschule Fulda campus, your events, your community.
                    </p>
                    <p>Discover, plan, and share everything happening around Hochschule Fulda in one place – from lectures and workshops to cultural nights, student clubs, and sports events.
                        EventCraft makes it easy for students, staff, and alumni to stay connected, find their next experience, and help create a more vibrant, welcoming campus life.</p>

                    <button className="mt-2 inline-flex items-center rounded-full bg-white/90 px-6 py-2 text-sm md:text-base font-semibold text-purple-700 shadow-md hover:bg-white transition">
                        Discover Events
                    </button>
                </div>
            </div>
        </section>
    );
}

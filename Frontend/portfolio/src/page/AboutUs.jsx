import { Link } from "react-router-dom";
import ZiaProfile from "../assets/zia.jpg";
import AreebProfile from "../assets/areeb.jpeg";
import VenkatProfile from "../assets/venkat.jpeg";
import DipeshProfile from "../assets/dipesh.jpeg";
import MaheshProfile from "../assets/mahesh.jpeg";
import LongProfile from "../assets/long.jpeg";
import PritProfile from "../assets/prit.jpg"

export default function AboutUs() {
    const teamMembers = [
        { name: "Mahesh Sharma", desc: "Team Lead", route: "/about-mahesh", photo: MaheshProfile },
        { name: "Zia Rasheed Ahmed", desc: "Fronotend Lead", route: "/about-zia", photo: ZiaProfile },
        { name: "Muhammad Areeb Baig", desc: "Backend Lead", route: "/about-areeb", photo: AreebProfile },
        { name: "Venkat Bhavan", desc: "Frontend", route: "/about-venkat", photo: VenkatProfile },
        { name: "Long Tran", desc: "Backend + GitHub Master", route: "/about-long", photo: LongProfile },
        { name: "Dipesh Bartaula", desc: "Backend", route: "/about-dipesh", photo: DipeshProfile },
        { name: "Prit Dholariya", desc: "Frontend", route: "/about-prit", photo: PritProfile },

    ];

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 p-10">
            <h1 className="text-4xl font-bold text-center mb-8">
                Global Distributed Software Development - AI5088 (WiSe25/26)
            </h1>
            <h1 className="text-3xl font-bold text-center mb-8 border-b border-gray-700 pb-4">
                Our Team – GDSD Project Group 3
            </h1>           
            <div className="text-center mb-8">
                <Link
                    to="/events-list"
                    className="inline-block bg-indigo-500 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-lg transition transform hover:scale-105"
                >
                    Go to Vertical Prototype - Join Event
                </Link>
            </div>
            <div className="text-center mb-8">
                <Link
                    to="/chat-selection"
                    className="inline-block bg-indigo-500 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-lg transition transform hover:scale-105"
                >
                    Go to Vertical Prototype - Chat
                </Link>
            </div>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-8">
                {teamMembers.map((member) => (
                    <Link
                        key={member.name}
                        to={member.route}
                        className="bg-gray-800 hover:bg-gray-700 rounded-2xl p-6 text-center shadow-md transition transform hover:scale-105"
                    >
                        {member.photo && (
                            <img
                                src={member.photo}
                                alt={member.name}
                                className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                            />
                        )}
                        <h2 className="text-xl font-semibold">{member.name}</h2>
                        <h3 className="text-xl font-semibold">{member.desc}</h3>
                        <p className="text-gray-400 mt-1">Click to view profile</p>
                    </Link>
                ))}
            </div>
            {/* Footer */}
            <footer className="text-center text-gray-500 text-sm pt-10 border-t border-gray-800">
                © {new Date().getFullYear()} Fulda University of Applied Sciences Software Engineering Project, FALL 2025/26
For Demonstration Only.
            </footer>
        </div>
    );
}

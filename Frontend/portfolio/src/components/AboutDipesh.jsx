import React from "react";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import ProfileImage from "../assets/dipesh.jpeg";
import { Link } from "react-router-dom";

const AboutDipesh = () => {
    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-gray-100 font-sans px-6 py-16">
            <div className="max-w-5xl mx-auto mb-8 text-center">
                <Link
                    to="/"
                    className="inline-block px-6 py-2 bg-indigo-500 text-white font-semibold rounded-full shadow-md hover:bg-indigo-600 transition"
                >
                    ← Back to Home
                </Link>
            </div>
            <div className="max-w-5xl mx-auto space-y-16">
                {/* Header Start */}
                <motion.header
                    className="flex flex-col md:flex-row items-center justify-center gap-8 text-center"
                    initial={{ opacity: 0, y: -40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="relative group">
                        <img
                            className="w-40 h-40 rounded-full border-4 border-indigo-500 shadow-lg object-cover group-hover:scale-105 transition-transform duration-300"
                            src={ProfileImage}
                            alt="Dipesh Bartaula"
                        />
                        <div className="absolute inset-0 rounded-full bg-indigo-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                    </div>
                    <div>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-white">
                            Dipesh Bartaula
                        </h1>
                        <p className="text-lg text-indigo-400 mt-1 font-medium">
                            Software Engineer
                        </p>
                        <div className="flex justify-center gap-6 mt-4 text-gray-400">
                            <a
                                href="mailto:zia.rasheed.ahmed573@gmail.com"
                                className="hover:text-indigo-400 transition"
                            >
                                <FaEnvelope size={22} />
                            </a>
                            <a
                                href="https://linkedin.com/in/zia-rasheed-ahmed"
                                target="_blank"
                                className="hover:text-indigo-400 transition"
                            >
                                <FaLinkedin size={22} />
                            </a>
                            <a
                                href="https://github.com/ZiaRasheedAhmed"
                                target="_blank"
                                className="hover:text-indigo-400 transition"
                            >
                                <FaGithub size={22} />
                            </a>
                        </div>
                    </div>
                </motion.header>
                {/* Header End */}

                {/* Body */}
                {[
                    {
                        title: "Profile",
                        content: (
                            <div className="flex flex-wrap gap-2">
                                <motion.span
                                    // whileHover={{ scale: 1.05 }}
                                    className="px-5 py-4 text-justify bg-gray-800 text-sm shadow-md hover:bg-indigo-600 hover:text-white transition"
                                >
                                    As a Software Engineer with several years of experience in full-stack web development, I’ve developed a strong foundation in building and optimizing data-driven applications. Currently advancing my expertise through a Master’s in Global Software Development, I’m focusing on database systems, where performance, scalability, and data integrity truly meet innovation. I enjoy collaborating with backend and database teams to design efficient data flows, integrate APIs, and fine-tune application performance. My experience spans foundational SQL, data structures, and relational concepts, with hands-on work in PostgreSQL and AWS cloud services. Driven by curiosity and precision, I’m passionate about translating complex data challenges into clean, efficient solutions. I’m eager to apply my technical and analytical skills towards database engineering, synchronization, and administration roles that make systems faster, smarter, and more reliable.
                                </motion.span>
                            </div>
                        ),
                    },
                    {
                        title: "Skills",
                        content: (
                            <div className="flex flex-wrap gap-2">
                                {[
                                    "React", "JavaScript", "HTML", "CSS", "Tailwind", "Python",
                                    "FastAPI", "REST API", "TypeScript", "SQL", "PostgreSQL",
                                    "Docker", "AWS", "CI/CD", "Git", "Terraform", "Agile/Scrum",
                                    "Performance Optimization",
                                ].map((skill) => (
                                    <motion.span
                                        key={skill}
                                        whileHover={{ scale: 1.05 }}
                                        className="px-3 py-1 bg-gray-800 rounded-full text-sm shadow-md hover:bg-indigo-600 hover:text-white transition"
                                    >
                                        {skill}
                                    </motion.span>
                                ))}
                            </div>
                        ),
                    },
                    {
                        title: "Professional Experience",
                        content: (
                            <div className="space-y-6">
                                {[
                                    {
                                        title: "Upwork — Freelance Software Engineer",
                                        date: "Sep 2024 – Mar 2025 | Karachi, Pakistan",
                                        points: [
                                            "Developed full-stack web applications with backend integration.",
                                            "Optimized SQL queries for performance and reporting.",
                                            "Used Git/GitHub for version control and collaboration.",
                                        ],
                                    },
                                    {
                                        title: "The Bee Codes — Frontend Developer",
                                        date: "Mar 2024 – Aug 2024 | Karachi, Pakistan",
                                        points: [
                                            "Developed responsive web applications with integrated APIs.",
                                            "Improved load times by 20% and enhanced accessibility.",
                                        ],
                                    },
                                    {
                                        title: "Xloop Digital North America Inc. — Software Engineer",
                                        date: "Nov 2022 – Oct 2023 | Karachi, Pakistan",
                                        points: [
                                            "Developed dashboards serving 5,000+ daily users.",
                                            "Integrated REST APIs and improved data efficiency by 20%.",
                                            "Automated CI/CD pipelines, reducing release time by 25%.",
                                        ],
                                    },
                                ].map((job) => (
                                    <motion.div
                                        key={job.title}
                                        whileHover={{ scale: 1.02 }}
                                        className="bg-gray-800/60 p-5 rounded-2xl shadow-lg"
                                    >
                                        <h3 className="text-xl font-semibold text-indigo-400">
                                            {job.title}
                                        </h3>
                                        <p className="text-gray-400 text-sm">{job.date}</p>
                                        <ul className="list-disc ml-6 mt-2 text-gray-300 space-y-1">
                                            {job.points.map((p) => (
                                                <li key={p}>{p}</li>
                                            ))}
                                        </ul>
                                    </motion.div>
                                ))}
                            </div>
                        ),
                    },
                    {
                        title: "Projects",
                        content: (
                            <ul className="list-disc ml-6 space-y-2 text-gray-300">
                                <li>
                                    <span className="font-semibold text-indigo-400">
                                        Cloud Computing Project:
                                    </span>{" "}
                                    Automated AWS S3 deployment with Terraform, cutting setup time
                                    by 40%.
                                </li>
                                <li>
                                    <span className="font-semibold text-indigo-400">
                                        Real-time Device Monitoring Portal:
                                    </span>{" "}
                                    Enhanced React dashboards, reducing alert time by 30%.
                                </li>
                                <li>
                                    <span className="font-semibold text-indigo-400">
                                        Academic Database Project:
                                    </span>{" "}
                                    Designed SQL schemas and generated complex reports.
                                </li>
                            </ul>
                        ),
                    },
                ].map((section, i) => (
                    <motion.section
                        key={section.title}
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: i * 0.2 }}
                    >
                        <h2 className="text-3xl font-semibold mb-4 flex items-center gap-2">
                            <span className="border-l-4 border-indigo-500 pl-3">
                                {section.title}
                            </span>
                        </h2>
                        {section.content}
                    </motion.section>
                ))}

                {/* Footer */}
                <footer className="text-center text-gray-500 text-sm pt-10 border-t border-gray-800">
                    © {new Date().getFullYear()} GDSD Project Group 3. All rights reserved.
                </footer>
            </div>
        </div>
    )
}

export default AboutDipesh

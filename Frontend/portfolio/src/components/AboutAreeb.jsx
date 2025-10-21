import React from "react";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import ProfileImage from "../assets/areeb.jpeg";
import { Link } from "react-router-dom";

const AboutAreeb = () => {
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
                            alt="Muhammad Areeb Baig"
                        />
                        <div className="absolute inset-0 rounded-full bg-indigo-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                    </div>
                    <div>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-white">
                            Muhammad Areeb Baig
                        </h1>
                        <p className="text-lg text-indigo-400 mt-1 font-medium">
                            Software Engineer
                        </p>
                        <div className="flex justify-center gap-6 mt-4 text-gray-400">
                            <a
                                href="mailto:muhammad.areeb-baig@informatik.hs-fulda.de"
                                className="hover:text-indigo-400 transition"
                            >
                                <FaEnvelope size={22} />
                            </a>
                            <a
                                href="https://linkedin.com/in/mareebbaig"
                                target="_blank"
                                className="hover:text-indigo-400 transition"
                            >
                                <FaLinkedin size={22} />
                            </a>
                            <a
                                href="https://github.com/mareebbaig"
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
                                    I'm a Full-Stack Software Engineer with over two years of experience in building and optimizing scalable systems across diverse modern stacks.
                                    My core strength lies in backend development, specializing in Java/Spring Boot for high-performance, cloud-native solutions, where I have proven my ability to enhance data delivery and response times.
                                    I am equally adept in the Node.js ecosystem and with modern frontend frameworks like React/Next.js. I approach the full SDLC with an architectural mindset, focusing on designing and deploying scalable microservices on AWS Cloud while leveraging Agile methodologies and tools like Docker and CI/CD to deliver reliable, high-usability solutions for complex processes.
                                </motion.span>
                            </div>
                        ),
                    },
                    {
                        title: "Skills",
                        content: (
                            <div className="flex flex-wrap gap-2">
                                {[
                                    "Java", "JavaScript", "Node", "React", "DevOps", "AWS",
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
                                        title: "A4Next GmbH - Full-Stack Developer",
                                        date: "May 2025 – Present | Fulda, Germany",
                                        points: [
                                            "Drove full-stack development by architecting Node.js microservices and using React/Next.js, boosting performance via Redis caching.",
                                        ],
                                    },
                                    {
                                        title: "JobDiva - Full-Stack Developer",
                                        date: "June 2023 – March 2025 | Karachi, Pakistan",
                                        points: [
                                            "Successfully modernized a high-volume Java platform, implementing Spring Boot features and reducing API latency.",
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
                        title: "Summary",
                        content: (
                            <ul className="list-disc ml-6 space-y-2 text-gray-300">
                                <li>
                                    <span className="font-semibold text-indigo-400">
                                        Overall Impact:
                                    </span>{" "}
                                    Consistently delivered scalable, efficient solutions throughout the full SDLC, leveraging AWS, Docker, and CI/CD for reliable deployment and operation.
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

export default AboutAreeb

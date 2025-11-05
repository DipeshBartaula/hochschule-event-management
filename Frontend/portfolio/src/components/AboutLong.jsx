import React from "react";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import ProfileImage from "../assets/long.jpeg";
import { Link } from "react-router-dom";

const AboutLong = () => {
    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-gray-100 font-sans relative">

            

            {/* Main Content Wrapper (added pt-20 to prevent overlap) */}
            <div className="px-6 pt-20 pb-16">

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
                                alt="Long Tran"
                            />
                            <div className="absolute inset-0 rounded-full bg-indigo-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                        </div>
                        <div>
                            <h1 className="text-4xl md:text-5xl font-extrabold text-white">
                                Long Tran
                            </h1>
                            <p className="text-lg text-indigo-400 mt-1 font-medium">
                                Software Engineer
                            </p>
                            <div className="flex justify-center gap-6 mt-4 text-gray-400">
                                <a
                                    href="mailto:phuclongtranphan112@gmail.com"
                                    className="hover:text-indigo-400 transition"
                                >
                                    <FaEnvelope size={22} />
                                </a>
                                <a
                                    href="https://www.linkedin.com/in/long-phan-phuc-tran-10297116b/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="hover:text-indigo-400 transition"
                                >
                                    <FaLinkedin size={22} />
                                </a>
                                <a
                                    href="https://github.com/LongTran112"
                                    target="_blank"
                                    rel="noreferrer"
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
                                        className="px-5 py-4 text-justify bg-gray-800 text-sm shadow-md hover:bg-indigo-600 hover:text-white transition"
                                    >
Hi, my name is Long, and I am a back-end software developer with 2.5 years of experience in Java and Spring Boot. I have solid knowledge of Spring Security and Role-Based Access Control (RBAC), a strong understanding of OOP and design patterns, and a firm background in Data Structures & Algorithms. I have hands-on experience with server-side rendering frameworks such as Thymeleaf and JSP, as well as writing unit tests using JUnit and Mockito. I have also worked on debugging legacy monolithic Spring projects. As a fast learner, I quickly adapt to new technologies and approach problem-solving with creativity. Outside of work, I enjoy researching and developing AI/ML-related projects and pursuing photography as a side hobby.
                                    </motion.span>
                                </div>
                            ),
                        },
                        {
                            title: "Skills",
                            content: (
                                <div className="flex flex-wrap gap-2">
                                    {[
                                        "Java", "Spring Boot", "Angular", "ReactJs", "Tailwind", "VueJs",
                                        "TypeScript", "SQL", "PostgreSQL",
                                        "AWS", "CI/CD", "Git", "Terraform", "Kubernetes", "Jenkins", "Docker"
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
                                            title: "Backend Developer at Renesas Electronics",
                                            date: "Jul 2023 – Mar 2025 | Ho Chi Minh city, Vietnam",
                                            points: [
                                                "Maintain legacy Oracle Agile PLM Application and its extensions programs",
                                                "Build Agile Process-Extentions (PX) as per business users requirements",
                                                "Working with business-users for migrating data from adjacent PLM applications to Agile PLM",
                                            ],
                                        },
                                        {
                                            title: "Backend Developer at KMS Technology",
                                            date: "Jan 2022 – Oct 2022 | Ho Chi Minh city, Vietnam",
                                            points: [
                                                "Debugging problems in legacy project using log files, Linux, Vim Editor",
                                                "Write Java code for resolving issues",
                                                "Write SQL code to resolve database-related tickets,",
                                            ],
                                        }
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
                                            Java and Spring Boot Ecommerce Project:
                                        </span>{" "}
                                        My Bachelor Thesis: E-commerce project using Java/ Spring Boot
                                    </li>
                                    <li>
                                        <span className="font-semibold text-indigo-400">
                                            Spring Boot - Autoscaling and Monitoring Project:
                                        </span>{" "}
                                        A Spring Boot application designed for deployment on Kubernetes with autoscaling, monitoring, and CI/CD integration
                                    </li>
                                    <li>
                                        <span className="font-semibold text-indigo-400">
                                            E-book Reading and Editing Web Application:
                                        </span>{" "}
                                        A web application for reading, editing E-book using Nodejs as back-end, cloud MongoDB as database and vanilla HTML, CSS, Javascript for front-end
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

                    {/* Footer (kept, empty) */}
                    <footer className="text-center text-gray-500 text-sm pt-10 border-t border-gray-800">
                    </footer>
                </div>
            </div>
        </div>
    )
}

export default AboutLong;
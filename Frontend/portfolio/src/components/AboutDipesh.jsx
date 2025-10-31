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
                href="mailto:dipesh.bartaula@informatik.hs-fulda.de"
                className="hover:text-indigo-400 transition"
              >
                <FaEnvelope size={22} />
              </a>
              <a
                href="https://www.linkedin.com/in/dipesh-bartaula-416289217/"
                target="_blank"
                className="hover:text-indigo-400 transition"
              >
                <FaLinkedin size={22} />
              </a>
              <a
                href="https://github.com/Dipesh-56"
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
                  Aspiring Software Developer currently focused on Software
                  Development and backend technologies, with growing experience
                  in MERN stack, machine learning, and cloud-based solutions.
                  <br />
                  Hands-on experience in building scalable web applications,
                  RESTful APIs, and data-driven systems during academic projects
                  and internships.
                  <br />
                  Passionate about exploring modern technologies to develop
                  secure, efficient, and user-centric digital solutions, with
                  interests in AI, distributed systems, and full-stack
                  development.
                </motion.span>
              </div>
            ),
          },
          {
            title: "Skills",
            content: (
              <div className="flex flex-wrap gap-2">
                {[
                  "Nodejs",
                  "JavaScript",
                  "React",
                  "HTML",
                  "CSS",
                  "Tailwind",
                  "Java",
                  "Sping Boot",
                  "Python",
                  "Pytorch",
                  "REST API",
                  "SQL",
                  "PostgreSQL",
                  "Docker",
                  "AWS",
                  "Git",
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
                    title: "Ganesha Computing(Pvt.)Ltd - Backend Intern",
                    date: "Aug 2025 – Nov 2025 | Hetauda, Nepal",
                    points: [
                      "Collaborated with the development team to build and optimize backend APIs for a social media application.",
                      "Designed and implemented authentication and authorization mechanisms to enhance application security.",
                      "Gained experience working with AWS S3 buckets while contributing to database management and ensuring efficient data handling.",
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
                    Deforestation Detection Using ML
                  </span>{" "}
                  Developed a machine learning-based system using PyTorch and
                  fast.ai to detect and segment deforested areas from satellite
                  images, enabling accurate analysis of land geography and
                  deforestation extent.
                </li>
                <li>
                  <span className="font-semibold text-indigo-400">
                    Content Management System
                  </span>{" "}
                  Developed a full-stack Content Management System using
                  React.js, Node.js, and MongoDB with secure APIs, CRUD
                  operations, and a responsive interface for efficient blog
                  management.
                </li>
                <li>
                  <span className="font-semibold text-indigo-400">
                    BookNest – Library Management System
                  </span>{" "}
                  Designed and developed a PHP and MySQL-based Library
                  Management System with secure authentication, CRUD operations,
                  and a dashboard to manage books, students, subscriptions, and
                  loans.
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
          © {new Date().getFullYear()} Fulda University of Applied Sciences Software Engineering Project, FALL 2025/26
For Demonstration Only.
        </footer>
      </div>
    </div>
  );
};

export default AboutDipesh;

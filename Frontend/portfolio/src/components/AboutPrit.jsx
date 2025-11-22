import React from "react";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import ProfileImage from "../assets/prit.jpg";
import { Link } from "react-router-dom";

const AboutDipesh = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-gray-100 font-sans relative">

      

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
                alt="Dipesh Bartaula"
              />
              <div className="absolute inset-0 rounded-full bg-indigo-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
            </div>

            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white">
                Prit Dholariya
              </h1>
              <p className="text-lg text-indigo-400 mt-1 font-medium">
                Software Engineer
              </p>
              <div className="flex justify-center gap-6 mt-4 text-gray-400">
                <a href="mailto:prit-sanjaybhai.dholariya@informatik.hs-fulda.de" className="hover:text-indigo-400 transition"><FaEnvelope size={22} /></a>
                <a href="https://www.linkedin.com/in/prit-dholariya-8870b2238/" target="_blank" rel="noreferrer" className="hover:text-indigo-400 transition"><FaLinkedin size={22} /></a>
                <a href="https://github.com/PritDholariya" target="_blank" rel="noreferrer" className="hover:text-indigo-400 transition"><FaGithub size={22} /></a>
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
                    Enthusiastic Software Developer with a strong focus on backend technologies and software development. 
                    Currently deepening expertise in the MERN stack, machine learning, and cloud computing. 
                    <br />
                    Gained hands-on experience in developing scalable web applications, creating RESTful APIs, 
                    and building data-driven solutions through academic projects and internships. 
                    <br />
                    Eager to explore emerging technologies to build secure, scalable, and user-focused digital products, 
                    with particular interest in AI, distributed systems, and full-stack development.
                  </motion.span>
                </div>
              ),
            },
            {
              title: "Skills",
              content: (
                <div className="flex flex-wrap gap-2">
                  {[
                    "Nodejs", "JavaScript", "React", "HTML", "CSS", "Tailwind", "Java", "Sping Boot",
                    "Python", "SQL", "PostgreSQL", "Docker", "AWS", "Git",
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
                        title: "NeonatHealth ",
                        date: "2024 | India",
                        points: [
                        "Built a healthcare platform using Next.js, MySQL, and AWS S3 for secure neonatal data handling.",
                        "Implemented doctor–patient chat system, medical record upload, and insulin tapering module.",
                        "Designed full-stack architecture focusing on scalability and data security."
                        ]
                        },
                  ].map((job) => (
                    <motion.div
                      key={job.title}
                      whileHover={{ scale: 1.02 }}
                      className="bg-gray-800/60 p-5 rounded-2xl shadow-lg"
                    >
                      <h3 className="text-xl font-semibold text-indigo-400">{job.title}</h3>
                      <p className="text-gray-400 text-sm">{job.date}</p>
                      <ul className="list-disc ml-6 mt-2 text-gray-300 space-y-1">
                        {job.points.map((p) => <li key={p}>{p}</li>)}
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
                <li><span className="font-semibold text-indigo-400">DiseaseShield</span> – Machine learning–based disease prediction system built using Django, Scikit-learn, and React, delivering probability-based diagnosis suggestions.</li>     
                <li><span className="font-semibold text-indigo-400">Bus Ticket Booking System</span> – Full-stack booking platform with seat selection, authentication, and booking management (Python, MySQL).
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

          {/* ✅ Footer (unchanged, no removal, no text) */}
          <footer className="text-center text-gray-500 text-sm pt-10 border-t border-gray-800"></footer>

        </div>
      </div>
    </div>
  );
};

export default AboutDipesh;
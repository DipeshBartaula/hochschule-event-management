import React from "react";
import { motion } from "framer-motion";
import { FaGithub, FaEnvelope } from "react-icons/fa";
import ProfileImage from "../assets/mahesh.jpeg";
import { Link } from "react-router-dom";

const AboutMahesh = () => {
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
                alt="Mahesh Sharma"
              />
              <div className="absolute inset-0 rounded-full bg-indigo-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
            </div>

            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white">
                Mahesh Sharma
              </h1>
              <p className="text-lg text-indigo-400 mt-1 font-medium">
                Software Engineer
              </p>
              <div className="flex justify-center gap-6 mt-4 text-gray-400">
                <a
                  href="mailto:mahesh.sharma@informatik.hs-fulda.de"
                  className="hover:text-indigo-400 transition"
                >
                  <FaEnvelope size={22} />
                </a>
                <a
                  href="https://github.com/ms-fulda"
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
                    Current focus on Telematics and Data Analytics with a strong
                    background in Blockchain, Web and Mobile app development. <br />
                    Over 5 years of expertise in building innovative solutions
                    across Web3/Blockchain, Fintech, and Gaming industries. <br />
                    Passionate about leveraging cutting-edge technologies to
                    create seamless and impactful user experiences.
                  </motion.span>
                </div>
              ),
            },
            {
              title: "Skills",
              content: (
                <div className="flex flex-wrap gap-2">
                  {[
                    "Typescript/Javascript",
                    "Python",
                    "ReactJS",
                    "React-native",
                    "AngularJS",
                    "Express",
                    "NestJS",
                    "KeystoneJS",
                    "Flask",
                    "Django",
                    "PostgreSQL",
                    "Docker",
                    "AWS",
                    "Azure",
                    "Git",
                    "Terraform",
                    "Agile/Scrum",
                    "Numpy",
                    "PyTorch",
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
                      title: "Proemion GmbH — Field Application Engineer",
                      date: "March 2025 - Current",
                      points: [
                        "Optimize workflows for FAEs and Customer Care collaboration.",
                        "Automate repetitive JIRA operations using Python.",
                        "Develop Jira Forge dashboards for enhanced analytics.",
                        "Document customer workflows for scalable support.",
                        "Develop custom internal Python packages using pytest.",
                      ],
                    },
                    {
                      title: "Venture23 — Software Engineer",
                      date: "Jun 2022 - Dec 2024 | Wyoming, USA",
                      points: [
                        "Built cross-platform crypto wallet supporting 20+ blockchains.",
                        "Researched Zero Knowledge Proofs for blockchain privacy.",
                        "Developed PoCs for private blockchain transactions.",
                        "Led UI/UX and gameplay systems in a Metaverse gaming project.",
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
                      <a href="https://railgun.org/" target="_blank" rel="noreferrer">
                        Railgun Protocol
                      </a>
                    </span>{" "}
                    Privacy system for EVM blockchain transactions.
                  </li>
                  <li>
                    <span className="font-semibold text-indigo-400">
                      <a href="https://gangstaverse.co/" target="_blank" rel="noreferrer">
                        Gangstaverse
                      </a>
                    </span>{" "}
                    Multi-chain metaverse gaming ecosystem with NFTs.
                  </li>
                  <li>
                    <span className="font-semibold text-indigo-400">
                      <a href="https://www.hanawallet.io/" target="_blank" rel="noreferrer">
                        Hana Wallet
                      </a>
                    </span>{" "}
                    Multi-chain crypto wallet (Browser Extension + Mobile).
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
                <span className="border-l-4 border-indigo-500 pl-3">{section.title}</span>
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
  );
};

export default AboutMahesh;
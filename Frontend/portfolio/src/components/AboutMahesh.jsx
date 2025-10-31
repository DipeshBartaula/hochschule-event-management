import React from "react";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import ProfileImage from "../assets/mahesh.jpeg";
import { Link } from "react-router-dom";

const AboutMahesh = () => {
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
                  Current focus on Telematics and Data Analytics with a strong
                  background in Blockchain, Web and Mobile app development.{" "}
                  <br />
                  Over 5 years of expertise in building innovative solutions
                  across Web3/Blockchain, Fintech, and Gaming industries. <br />
                  Passionate about leveraging cutting-edge technologies to
                  create seamless and impactful user experiences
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
                      "Optimize FAE and Customer Care workflows to enhance collaboration and streamline customer interactions.",
                      "Automate repetitive JIRA tasks with flexible Python scripts, improving efficiency using VS Code Tasks and GitHub Submodules.",
                      "Lead Jira Forge apps integration, including custom dashboard gadgets, to provide enhanced customer-facing insights not achievable through standard Jira features.",
                      "Develop scalable Python scripts to automate Jira tasks, including organization management, user group management, and access control for efficient customer support.",
                      "Optimize workflows for FAEs to boost customer collaboration and streamline the interactions.",
                      "Document customer care workflows comprehensively to ensure knowledge sharing and process consistency.",
                      "Develop and maintain custom Python packages utilizing pytest to automate testing of development work done by FAEs, ensuring code quality and efficiency.",
                    ],
                  },
                  {
                    title: "Venture23 — Software Engineer",
                    date: "Jun 2022 - Dec 2024 | Wyoming, USA",
                    points: [
                      "Build cross-platform crypto-wallet supporting more than 20 blockchains.",
                      "Research on achieving privacy on web3 with Zero Knowledge Proofs.",
                      "Create Proof of Concept (PoC) to transform public blockchain transactions into private transactions.",
                      "Lead UI/UX and the actual game-play of Metaverse games.",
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
                    <a href="https://railgun.org/" target="_blank">
                      Railgun Protocol
                    </a>
                  </span>{" "}
                  Open-source Protocol that allows achieving privacy on
                  EVM-based blockchains
                </li>
                <li>
                  <span className="font-semibold text-indigo-400">
                    <a href="https://gangstaverse.co/" target="_blank">Gangstaverse</a>
                  </span>{" "}
                  Gangstaverse is a multi-chain Metaverse (ICON, SUI, Base) with
                  5,555 Gangstabet NFT collection, a virtual Emerald city of
                  mobs and detectives, and a semi-passive game Gangwar where
                  NFTs fight with each other for commanding their superiority.
                </li>
                <li>
                  <span className="font-semibold text-indigo-400">
                    <a href="https://www.hanawallet.io/" target="_blank">
                    Hana wallet</a>
                  </span>{" "}
                  Multi-chain wallet available as browser extension and android/mobile mobile wallet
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

export default AboutMahesh;

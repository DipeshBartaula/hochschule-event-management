import React from "react";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import ProfileImage from "../assets/venkat.jpeg";
import { Link } from "react-router-dom";

export default function AboutVenkat() {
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
        {/* Header */}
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
              alt="Venkat Bhavan"
            />
            <div className="absolute inset-0 rounded-full bg-indigo-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white">
              Venkat Bhavan Tati
            </h1>
            <p className="text-lg text-indigo-400 mt-1 font-medium">
              Master’s Student | Frontend Developer
            </p>
            <div className="flex justify-center gap-6 mt-4 text-gray-400">
              <a
                href="mailto:venkatbhavan@gmail.com"
                className="hover:text-indigo-400 transition"
              >
                <FaEnvelope size={22} />
              </a>
              <a
                href="https://www.linkedin.com/in/venkat-bhavan-tati-261032184/"
                target="_blank"
                className="hover:text-indigo-400 transition"
              >
                <FaLinkedin size={22} />
              </a>
              <a
                href="https://github.com/venkatbhavan"
                target="_blank"
                className="hover:text-indigo-400 transition"
              >
                <FaGithub size={22} />
              </a>
            </div>
          </div>
        </motion.header>

        {/* Sections */}
        {[
          {
            title: "Profile",
            content: (
              <div className="flex flex-wrap gap-2">
                <motion.span className="px-5 py-4 text-justify bg-gray-800 text-sm shadow-md hover:bg-indigo-600 hover:text-white transition">
                  As a Master’s student in Global Software Development at Hochschule Fulda,
                  I’m passionate about continuously learning and exploring new technologies in
                  modern software engineering. I enjoy understanding how different layers of an
                  application connect — from intuitive user interfaces to reliable backend systems
                  and efficient data management.
                  <br />
                  <br />
                  My current focus is on enhancing my skills in React.js, JavaScript, and other
                  modern frontend frameworks, while deepening my understanding of databases, APIs,
                  and cloud-based systems.
                  <br />
                  <br />
                  I’m a highly motivated learner who enjoys solving real-world challenges through
                  teamwork and innovation. My goal is to grow into a well-rounded full-stack
                  developer, capable of designing scalable, user-friendly, and high-performance
                  applications that deliver real value to users and organizations.
                </motion.span>
              </div>
            ),
          },
          {
            title: "Skills",
            content: (
              <div className="flex flex-wrap gap-2">
                {[
                  "React",
                  "JavaScript",
                  "HTML",
                  "CSS",
                  "Tailwind CSS",
                  "Python",
                  "SQL",
                  "PostgreSQL",
                  "Git & GitHub",
                  "AWS",
                  "Node.js",
                  "Teamwork",
                  "Problem Solving",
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
            title: "Coursework & Academic Focus",
            content: (
              <ul className="list-disc ml-6 space-y-2 text-gray-300">
                <li>
                  <span className="font-semibold text-indigo-400">
                    Global Software Development:
                  </span>{" "}
                  Studying agile collaboration, project management, and distributed software engineering.
                </li>
                <li>
                  <span className="font-semibold text-indigo-400">
                    Cloud & Web Technologies:
                  </span>{" "}
                  Exploring cloud architecture, web applications, and deployment automation.
                </li>
                <li>
                  <span className="font-semibold text-indigo-400">
                    Database Systems:
                  </span>{" "}
                  Working with SQL, PostgreSQL, and data modeling for high-performance systems.
                </li>
                <li>
                  <span className="font-semibold text-indigo-400">
                    Frontend Development:
                  </span>{" "}
                  Building responsive UIs with React.js and Tailwind CSS.
                </li>
              </ul>
            ),
          },
          {
            title: "Projects",
            content: (
              <ul className="list-disc ml-6 space-y-4 text-gray-300">
                {/* Deep Learning Project */}
                <li>
                  <span className="font-semibold text-indigo-400">
                    Dual-Stage Deep Learning Framework for Violence Detection:
                  </span>{" "}
                  Designed and implemented a real-time public violence detection system using a two-stage deep learning approach — 
                  <strong> Faster R-CNN Inception V2 </strong> for human detection and 
                  <strong> MobileNet V2 </strong> for activity classification. Built with 
                  <strong> Python, TensorFlow, Keras, and OpenCV</strong>, achieving 
                  <strong> 96.3% testing accuracy</strong> on real CCTV footage. Applied 
                  transfer learning, preprocessing, and optimization to enhance real-time 
                  performance. Strengthened expertise in <strong>computer vision</strong>, 
                  <strong> deep learning</strong>, and <strong>AI-based safety systems</strong>.
                </li>

                {/* Cloud Computing Project */}
                <li>
                  <span className="font-semibold text-indigo-400">
                    Cloud-Based Web Application Deployment:
                  </span>{" "}
                  Designed and deployed a <strong>cloud-based web application</strong> using 
                  <strong> AWS EC2, S3, and Lambda</strong> to demonstrate scalable, serverless 
                  architecture for real-time data processing and storage. Integrated with 
                  <strong> Docker</strong> and <strong>GitHub Actions CI/CD pipeline</strong> 
                  for automated deployment and version control. Implemented <strong>load balancing</strong>, 
                  <strong> fault tolerance</strong>, and <strong>monitoring</strong> via 
                  AWS CloudWatch, ensuring high reliability. Developed using 
                  <strong> React.js</strong> and <strong>Node.js</strong>, the project showcased 
                  <strong> cloud-native principles</strong>, <strong>DevOps workflows</strong>, 
                  and improved scalability under dynamic workloads.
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
}

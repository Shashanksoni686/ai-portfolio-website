import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./App.css";

/* =======================
   TYPES
======================= */

interface Message {
  role: "user" | "bot";
  text: string;
}

interface Project {
  title: string;
  description: string;
  tech: string[];
}

/* =======================
   PROJECT CARD COMPONENT
======================= */

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="project-card interactive"
      onClick={() => setOpen(!open)}
    >
      <h3>{project.title}</h3>

      {open && (
        <div className="project-details">
          <p>{project.description}</p>
          <div className="tech-tags">
            {project.tech.map((t, i) => (
              <span key={i} className="tech-tag">
                {t}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* =======================
   MAIN APP
======================= */

function App() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage: Message = { role: "user", text: message };
    setChat((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const res = await axios.post("http://127.0.0.1:8000/chat", {
        message: userMessage.text,
      });

      const botMessage: Message = {
        role: "bot",
        text: res.data.response,
      };

      setChat((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
    }

    setLoading(false);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  return (
    <div className="container">

      {/* HERO */}
      <section className="hero">
        <h1>Hi, I'm Shashank 👋</h1>
        <p>Full Stack Developer building AI-powered applications.</p>

        <a
          href={process.env.PUBLIC_URL + "/resume.pdf"}
          download
          className="resume-btn"
        >
          Download Resume
        </a>
      </section>

      {/* ABOUT */}
      <section className="section">
        <h2>About Me</h2>
        <p>
          I'm a Java & React developer with strong problem-solving skills.
          Passionate about backend systems and AI-driven applications.
        </p>
      </section>

      {/* SKILLS */}
      <section className="section">
        <h2>Skills</h2>

        <div className="skills-category">
          <h4>Languages</h4>
          <ul className="skills">
            <li>Java</li>
            <li>Python</li>
            <li>JavaScript</li>
          </ul>
        </div>

        <div className="skills-category">
          <h4>Frontend</h4>
          <ul className="skills">
            <li>React</li>
            <li>Next.js</li>
            <li>Three.js</li>
            <li>React Three Fiber</li>
            <li>Tailwind CSS</li>
            <li>HTML & CSS</li>
          </ul>
        </div>

        <div className="skills-category">
          <h4>Backend & Database</h4>
          <ul className="skills">
            <li>Node.js</li>
            <li>Express</li>
            <li>MongoDB</li>
            <li>MySQL</li>
            <li>Supabase</li>
            <li>Prisma ORM</li>
          </ul>
        </div>

        <div className="skills-category">
          <h4>Tools & Platforms</h4>
          <ul className="skills">
            <li>Git</li>
            <li>GitHub</li>
            <li>Ubuntu</li>
          </ul>
        </div>
      </section>

      {/* CHAT */}
      <section className="chat-section">
        <div className="chat-header">
          <h2>Ask My AI Resume Assistant 🤖</h2>
          <button
            className="clear-btn"
            onClick={() => setChat([])}
            disabled={loading}
          >
            Clear Chat
          </button>
        </div>

        <div className="chat-box">
          {chat.map((msg, index) => (
            <div key={index} className={`message ${msg.role}`}>
              {msg.text}
            </div>
          ))}

          {loading && (
            <div className="message bot typing">
              AI is thinking...
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        <div className="input-area">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask about my experience..."
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage} disabled={loading}>
            {loading ? "..." : "Send"}
          </button>
        </div>
      </section>

      {/* PROJECTS */}
      <section className="section" id="projects">
        <h2>Projects</h2>

        {[
          {
            title: "CapitalFlow – Full-Stack Personal Finance Platform",
            description:
              "AI-powered personal finance platform providing intelligent insights from user financial data with secure authentication and protected APIs.",
            tech: ["Next.js", "Gemini AI", "Supabase", "Prisma ORM", "Tailwind CSS"],
          },
          {
            title: "3D Interactive Portfolio Website",
            description:
              "Immersive real-time 3D portfolio built using React and Three.js with modular architecture and optimized rendering performance.",
            tech: ["React", "Three.js", "React Three Fiber", "GSAP"],
          },
          {
            title: "AI-Enhanced Social Platform (MERN)",
            description:
              "Full-stack MERN application with authentication, role-based access control, and AI-powered content analysis.",
            tech: ["React", "Node.js", "Express", "MongoDB", "OpenAI API"],
          },
        ].map((project, index) => (
          <ProjectCard key={index} project={project} />
        ))}
      </section>

    </div>
  );
}

export default App;
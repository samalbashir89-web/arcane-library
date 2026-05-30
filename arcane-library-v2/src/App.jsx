import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import "./App.css";
import libraryBg from "./assets/new-main-hall.jpg";

export default function App() {
  const [view, setView] = useState("hall");

  const [mousePosition, setMousePosition] = useState({
    x: 0,
    y: 0,
  });

  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 30;
      const y = (e.clientY / window.innerHeight - 0.5) * 30;

      setMousePosition({
        x,
        y,
      });
    };

    window.addEventListener(
      "mousemove",
      handleMouseMove
    );

    return () =>
      window.removeEventListener(
        "mousemove",
        handleMouseMove
      );
  }, []);

  const categories = [
    {
      title: "Mythology",
      top: "32%",
      left: "18%",
    },
    {
      title: "Philosophy",
      top: "35%",
      left: "38%",
    },
    {
      title: "History",
      top: "42%",
      left: "55%",
    },
    {
      title: "Science",
      top: "32%",
      left: "72%",
    },
    {
      title: "Literature",
      top: "68%",
      left: "18%",
    },
  ];

  if (view !== "hall") {
    return (
      <div className="app">
        <div className="dark-overlay"></div>

        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            zIndex: 100,
          }}
        >
          <h1>{view}</h1>

          <p>This wing is under construction.</p>

          <button
            onClick={() => setView("hall")}
            style={{
              padding: "12px 24px",
              marginTop: "20px",
              cursor: "pointer",
            }}
          >
            Return To Main Hall
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <motion.img
        src={libraryBg}
        className="background-image"
        alt="Arcane Library"
        animate={{
          x: mousePosition.x * -0.35,
          y: mousePosition.y * -0.35,
          scale: 1.02,
        }}
        transition={{
          type: "tween",
          duration: 1,
        }}
      />

      <div className="dark-overlay"></div>

      <div className="magic-particles">
        {[...Array(15)].map((_, i) => (
          <span
            key={i}
            className="particle"
          />
        ))}
      </div>

      {categories.map((category, index) => (
        <div
          key={index}
          className="hotspot"
          style={{
            top: category.top,
            left: category.left,
          }}
          onClick={() =>
            setView(category.title)
          }
        />
      ))}
    </div>
  );
}
"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

export default function ConfettiAnimation() {
  const [dimensions, setDimensions] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  }));
  const [recycle, setRecycle] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (isComplete) return;

    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions, { passive: true });

    return () => {
      window.removeEventListener("resize", updateDimensions);
    };
  }, [isComplete]);

  useEffect(() => {
    // Stop emitting new confetti after 5 seconds, allowing existing pieces to fall off
    const timer = setTimeout(() => {
      setRecycle(false);
    }, 5000);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  if (isComplete || dimensions.width === 0 || dimensions.height === 0) {
    return null;
  }

  return (
    <Confetti
      width={dimensions.width}
      height={dimensions.height}
      recycle={recycle}
      numberOfPieces={350}
      gravity={0.2}
      onConfettiComplete={() => setIsComplete(true)}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />
  );
}

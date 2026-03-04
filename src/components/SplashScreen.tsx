import React, { useState, useEffect } from "react";
import DukaanLogo from "./DukaanLogo";

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [zoomIn, setZoomIn] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Doors open at 0.8s, finish at 1.6s. Then zoom in.
    const zoomTimer = setTimeout(() => setZoomIn(true), 1600);
    const fadeTimer = setTimeout(() => setFadeOut(true), 2200);
    const removeTimer = setTimeout(() => onFinish(), 2600);
    return () => {
      clearTimeout(zoomTimer);
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-background transition-opacity duration-300 ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className={zoomIn ? "animate-zoom-in" : ""}>
        <DukaanLogo animateDoors className="w-40 h-40 md:w-56 md:h-56" />
      </div>
    </div>
  );
};

export default SplashScreen;

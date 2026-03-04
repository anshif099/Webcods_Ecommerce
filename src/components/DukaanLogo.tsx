import React from "react";

interface DukaanLogoProps {
  variant?: "dark" | "light";
  animateDoors?: boolean;
  className?: string;
}

const DukaanLogo: React.FC<DukaanLogoProps> = ({
  variant = "dark",
  animateDoors = false,
  className = "",
}) => {
  const fill = variant === "dark" ? "#1a1a1a" : "#ffffff";
  const doorFill = variant === "dark" ? "#2a2a2a" : "#e0e0e0";
  const windowFill = variant === "dark" ? "#444" : "#ccc";
  const awningStripe = variant === "dark" ? "#333" : "#ddd";

  return (
    <svg
      viewBox="0 0 200 220"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Dukaan logo"
    >
      {/* Sign board */}
      <rect x="30" y="10" width="140" height="40" rx="6" fill={fill} />
      <text
        x="100"
        y="37"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="22"
        fontWeight="bold"
        fill={variant === "dark" ? "#fff" : "#1a1a1a"}
        letterSpacing="3"
      >
        DUKAAN
      </text>

      {/* Sign board legs */}
      <rect x="50" y="50" width="4" height="12" fill={fill} />
      <rect x="146" y="50" width="4" height="12" fill={fill} />

      {/* Awning */}
      <path
        d="M20 62 L100 62 L180 62 L170 90 L30 90 Z"
        fill={fill}
      />
      {/* Awning stripes */}
      <path d="M45 62 L38 90" stroke={awningStripe} strokeWidth="1.5" />
      <path d="M75 62 L68 90" stroke={awningStripe} strokeWidth="1.5" />
      <path d="M105 62 L102 90" stroke={awningStripe} strokeWidth="1.5" />
      <path d="M135 62 L135 90" stroke={awningStripe} strokeWidth="1.5" />
      <path d="M165 62 L165 90" stroke={awningStripe} strokeWidth="1.5" />
      {/* Scalloped edge */}
      <path
        d="M30 90 Q40 100 50 90 Q60 100 70 90 Q80 100 90 90 Q100 100 110 90 Q120 100 130 90 Q140 100 150 90 Q160 100 170 90"
        fill={fill}
      />

      {/* Building body */}
      <rect x="30" y="90" width="140" height="110" fill={variant === "dark" ? "#f5f5f5" : "#2a2a2a"} />
      <rect x="30" y="90" width="140" height="110" fill="none" stroke={fill} strokeWidth="3" />

      {/* Windows */}
      <rect x="45" y="100" width="30" height="25" rx="2" fill={windowFill} stroke={fill} strokeWidth="2" />
      <line x1="60" y1="100" x2="60" y2="125" stroke={fill} strokeWidth="1.5" />
      <line x1="45" y1="112" x2="75" y2="112" stroke={fill} strokeWidth="1.5" />

      <rect x="125" y="100" width="30" height="25" rx="2" fill={windowFill} stroke={fill} strokeWidth="2" />
      <line x1="140" y1="100" x2="140" y2="125" stroke={fill} strokeWidth="1.5" />
      <line x1="125" y1="112" x2="155" y2="112" stroke={fill} strokeWidth="1.5" />

      {/* Door frame */}
      <rect x="80" y="135" width="40" height="65" rx="2" fill="none" stroke={fill} strokeWidth="2.5" />

      {/* Left door */}
      <g className={animateDoors ? "animate-door-left" : ""}>
        <rect x="80" y="135" width="20" height="65" fill={doorFill} stroke={fill} strokeWidth="1.5" />
        <circle cx="96" cy="168" r="2" fill={fill} />
      </g>

      {/* Right door */}
      <g className={animateDoors ? "animate-door-right" : ""}>
        <rect x="100" y="135" width="20" height="65" fill={doorFill} stroke={fill} strokeWidth="1.5" />
        <circle cx="104" cy="168" r="2" fill={fill} />
      </g>
    </svg>
  );
};

export default DukaanLogo;

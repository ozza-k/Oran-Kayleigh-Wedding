import { FC } from "react";

interface MonogramProps {
  className?: string;
  width?: number;
  height?: number;
}

export const Monogram: FC<MonogramProps> = ({ className = "", width = 100, height = 100 }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Decorative Outer Ring */}
      <circle cx="100" cy="100" r="95" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.4" />
      <circle cx="100" cy="100" r="88" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" strokeOpacity="0.6" />
      
      {/* Top Floral Accents */}
      <path d="M100 15C105 25 115 30 120 25C115 20 105 15 100 15Z" fill="currentColor" fillOpacity="0.7" />
      <path d="M100 15C95 25 85 30 80 25C85 20 95 15 100 15Z" fill="currentColor" fillOpacity="0.7" />
      
      {/* Bottom Floral Accents */}
      <path d="M100 185C105 175 115 170 120 175C115 180 105 185 100 185Z" fill="currentColor" fillOpacity="0.7" />
      <path d="M100 185C95 175 85 170 80 175C85 180 95 185 100 185Z" fill="currentColor" fillOpacity="0.7" />

      {/* Interlocking O & K */}
      {/* The O */}
      <ellipse cx="85" cy="100" rx="35" ry="45" stroke="currentColor" strokeWidth="3" fill="none" />
      <ellipse cx="85" cy="100" rx="28" ry="38" stroke="currentColor" strokeWidth="1" fill="none" />
      
      {/* The K */}
      <path d="M125 50V150" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M165 50C165 50 140 85 125 100C135 110 160 145 165 150" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M125 100C125 100 145 70 155 60" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />

      {/* The Ampersand */}
      <path d="M110 115C105 120 100 125 95 120C90 115 95 105 100 100C105 95 110 85 105 80C100 75 95 80 90 85" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
};

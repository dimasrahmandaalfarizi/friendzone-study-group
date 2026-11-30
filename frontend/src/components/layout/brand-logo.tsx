import React from "react";

interface BrandLogoIconProps {
  className?: string;
}

export function BrandLogoIcon({ className = "h-5 w-5" }: BrandLogoIconProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Connecting spokes */}
      <line x1="50" y1="40" x2="50" y2="28" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <line x1="61.4" y1="48.3" x2="72.8" y2="44.6" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <line x1="57.1" y1="61.7" x2="64.1" y2="71.4" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <line x1="42.9" y1="61.7" x2="35.9" y2="71.4" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <line x1="38.6" y1="48.3" x2="27.2" y2="44.6" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />

      {/* Center hub ring */}
      <circle cx="50" cy="52" r="12" stroke="currentColor" strokeWidth="7" />

      {/* 5 Outer satellite rings */}
      <circle cx="50" cy="19" r="9" stroke="currentColor" strokeWidth="6.5" />
      <circle cx="81.4" cy="41.8" r="9" stroke="currentColor" strokeWidth="6.5" />
      <circle cx="69.4" cy="78.7" r="9" stroke="currentColor" strokeWidth="6.5" />
      <circle cx="30.6" cy="78.7" r="9" stroke="currentColor" strokeWidth="6.5" />
      <circle cx="18.6" cy="41.8" r="9" stroke="currentColor" strokeWidth="6.5" />
    </svg>
  );
}

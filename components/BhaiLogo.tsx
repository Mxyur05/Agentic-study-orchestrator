"use client";

import React from "react";

export function BhaiLogo({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 drop-shadow-[0_4px_12px_rgba(10,132,255,0.28)] transition-transform duration-300 hover:scale-105"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bhaiPrismBgLogo" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="55%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>
        <linearGradient id="bhaiPrismStrokeLogo" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#0A84FF" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="15" fill="url(#bhaiPrismBgLogo)" />
      <rect x="5" y="5" width="54" height="54" rx="14" stroke="url(#bhaiPrismStrokeLogo)" strokeWidth="2" />
      <polygon
        points="32,11 49,21 49,43 32,53 15,43 15,21"
        stroke="url(#bhaiPrismStrokeLogo)"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M23 19H34.5C38.4 19 41 21.1 41 24.4C41 26.8 39.5 28.6 37.2 29.4C40.1 30.2 42 32.3 42 35.3C42 39.1 38.9 41.5 34.2 41.5H23V19Z"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M23 29.8H35.5" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M46 14L47.3 17.7L51 19L47.3 20.3L46 24L44.7 20.3L41 19L44.7 17.7L46 14Z" fill="#34D399" />
    </svg>
  );
}
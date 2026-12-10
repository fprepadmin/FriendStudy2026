"use client";

import React from "react";

export function FriendMascot({
  size = 56,
  mood = "happy",
  className = "",
}: {
  size?: number;
  mood?: "happy" | "studying" | "cheering";
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fsGrad1" x1="8" y1="8" x2="72" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
        <linearGradient id="fsGrad2" x1="20" y1="15" x2="60" y2="65" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EEF2FF" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>

      {/* Cute ears */}
      <circle cx="22" cy="20" r="10" fill="url(#fsGrad1)" />
      <circle cx="58" cy="20" r="10" fill="url(#fsGrad1)" />
      <circle cx="22" cy="20" r="5" fill="#FBCFE8" />
      <circle cx="58" cy="20" r="5" fill="#FBCFE8" />

      {/* Main head */}
      <rect x="14" y="18" width="52" height="46" rx="22" fill="url(#fsGrad1)" />
      <rect x="20" y="25" width="40" height="33" rx="16" fill="url(#fsGrad2)" />

      {/* Cheeks */}
      <ellipse cx="26" cy="45" rx="4" ry="2.5" fill="#FDA4AF" opacity="0.7" />
      <ellipse cx="54" cy="45" rx="4" ry="2.5" fill="#FDA4AF" opacity="0.7" />

      {/* Eyes */}
      {mood === "cheering" ? (
        <>
          <path d="M27 39 Q30 35 33 39" stroke="#312E81" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M47 39 Q50 35 53 39" stroke="#312E81" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="30" cy="39" r="3.2" fill="#312E81" />
          <circle cx="50" cy="39" r="3.2" fill="#312E81" />
          <circle cx="31.2" cy="37.8" r="1.1" fill="#FFFFFF" />
          <circle cx="51.2" cy="37.8" r="1.1" fill="#FFFFFF" />
        </>
      )}

      {/* Smile */}
      <path
        d={mood === "studying" ? "M36 47 Q40 49 44 47" : "M34 46 Q40 52 46 46"}
        stroke="#4F46E5"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />

      {/* Little sparkle star */}
      <path
        d="M66 12 L67.8 16.2 L72 18 L67.8 19.8 L66 24 L64.2 19.8 L60 18 L64.2 16.2 Z"
        fill="#FBBF24"
      />
    </svg>
  );
}

export function StudyFriendsHeroSvg({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 200" fill="none" className={className} aria-hidden="true">
      <rect x="16" y="20" width="288" height="160" rx="24" fill="rgba(255,255,255,0.14)" />
      {/* Desk */}
      <rect x="40" y="140" width="240" height="12" rx="6" fill="rgba(255,255,255,0.35)" />
      {/* Book 1 */}
      <rect x="64" y="106" width="54" height="34" rx="8" fill="#FDE68A" />
      <rect x="70" y="112" width="42" height="5" rx="2.5" fill="#F59E0B" />
      <rect x="70" y="122" width="30" height="4" rx="2" fill="#F59E0B" opacity="0.6" />
      {/* Laptop / Study Screen */}
      <rect x="128" y="84" width="84" height="56" rx="10" fill="#FFFFFF" />
      <rect x="136" y="92" width="68" height="36" rx="6" fill="#E0E7FF" />
      <circle cx="154" cy="110" r="9" fill="#6366F1" />
      <circle cx="176" cy="110" r="9" fill="#EC4899" />
      <circle cx="192" cy="100" r="5" fill="#10B981" />
      {/* Cute Clock */}
      <circle cx="244" cy="114" r="22" fill="#FFFFFF" />
      <circle cx="244" cy="114" r="17" fill="#EEF2FF" />
      <path d="M244 103 V114 L252 118" stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" />
      {/* Floating stars */}
      <circle cx="62" cy="56" r="6" fill="#FDE047" />
      <circle cx="256" cy="54" r="5" fill="#A7F3D0" />
      <circle cx="160" cy="46" r="4" fill="#FBCFE8" />
    </svg>
  );
}

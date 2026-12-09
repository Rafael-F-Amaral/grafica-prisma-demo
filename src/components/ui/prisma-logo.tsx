import React from 'react';

export function PrismaLogo({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      suppressHydrationWarning
      viewBox="0 0 220 64"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      {...props}
    >
      {/* Geometric Prism Mark */}
      <polygon
        points="32,8 56,50 8,50"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <polygon points="32,8 56,50 32,38" fill="currentColor" />
      <polygon points="32,8 8,50 32,38" fill="#0F766E" />
      <polygon points="8,50 56,50 32,38" fill="#EA580C" fillOpacity="0.9" />
      {/* Brand Wordmark */}
      <text
        x="72"
        y="34"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize="22"
        fontWeight="800"
        letterSpacing="-0.5"
        fill="currentColor"
      >
        PRISMA
      </text>
      <text
        x="73"
        y="49"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize="10"
        fontWeight="700"
        letterSpacing="2.4"
        fill="#94A3B8"
      >
        GRÁFICA &amp; OS
      </text>
    </svg>
  );
}

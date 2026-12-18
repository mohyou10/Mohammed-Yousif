import React from 'react';

export interface PromeLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  svgStyle?: React.CSSProperties;
}

const SIZE_CLASSES: Record<NonNullable<PromeLogoProps['size']>, { box: string; svg: string }> = {
  sm: {
    box: 'h-9 px-2 rounded-xs',
    svg: 'h-7 w-auto',
  },
  md: {
    box: 'h-11 sm:h-12 px-2.5 sm:px-3 rounded-xs',
    svg: 'h-9 sm:h-10 w-auto',
  },
  lg: {
    box: 'h-16 px-4 rounded-sm',
    svg: 'h-13 w-auto',
  },
};

/**
 * Official Stacked Two-Line PROME Brand Wordmark
 * - Exact layout: PRO (top line) / ME (centered directly underneath).
 * - Background is ALWAYS pure black (#000000) regardless of theme.
 * - "PRO" (with integrated football-shaped "O") tracks the active theme accent (`--accent`).
 * - "ME" is ALWAYS pure white (#FFFFFF).
 */
export const PromeLogo: React.FC<PromeLogoProps> = ({ size = 'md', className = '', svgStyle }) => {
  const dims = SIZE_CLASSES[size];

  return (
    <div
      data-testid="prome-logo"
      className={`inline-flex items-center justify-center shrink-0 select-none border border-white/15 shadow-xs ${dims.box} ${className}`}
      style={{ backgroundColor: '#000000' }}
    >
      <svg
        viewBox="0 0 111 66"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="PROME"
        className={dims.svg}
        style={svgStyle}
      >
        <title>PROME</title>

        {/* TOP LINE: PRO (Active Theme Accent) */}
        <g style={{ fill: 'var(--accent, #ccff00)', color: 'var(--accent, #ccff00)' }}>
          {/* P */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8 5H30.5L34 8.5V18L30.5 21.5H14.8V32H8V5ZM14.8 10.6V16.2H26.2L27.6 14.8V12L26.2 10.6H14.8Z"
          />

          {/* R */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M40 5H63.5L67 8.5V17.2L63.5 20.7H59.6L68 32H60.2L52.6 21H46.8V32H40V5ZM46.8 10.6V15.6H59.2L60.6 14.2V12L59.2 10.6H46.8Z"
          />

          {/* O — Integrated Symmetrical Football */}
          <circle
            cx="88.5"
            cy="18.5"
            r="12.1"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.6"
          />
          <polygon points="88.5,14.1 92.68,17.14 91.09,22.06 85.91,22.06 84.32,17.14" />
          <line x1="88.5" y1="14.1" x2="88.5" y2="7.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="92.68" y1="17.14" x2="98.77" y2="15.16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="91.09" y1="22.06" x2="94.85" y2="27.24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="85.91" y1="22.06" x2="82.15" y2="27.24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="84.32" y1="17.14" x2="78.23" y2="15.16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </g>

        {/* BOTTOM LINE: ME (Centered directly beneath PRO, Always Pure White) */}
        <g fill="#ffffff">
          {/* M */}
          <path d="M22 37H30L39 49.8L48 37H56V61H49.4V45.4L41.2 56.8H36.8L28.6 45.4V61H22V37Z" />
          {/* E */}
          <path d="M63 37H89V42.4H69.6V46.4H86.5V51.6H69.6V55.6H89V61H63V37Z" />
        </g>
      </svg>
    </div>
  );
};

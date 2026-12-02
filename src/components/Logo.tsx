import React from 'react';

interface LogoProps {
  size?: number;
  variant?: 'dark' | 'light';
}

export const Logo: React.FC<LogoProps> = ({ size = 34, variant = 'dark' }) => {
  const outerStroke = variant === 'dark' ? '#FFFFFF' : '#0B162C';
  const innerBg = variant === 'dark' ? '#132240' : '#F1F5F9';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="10" fill={innerBg} />
      <path
        d="M10 26V16C10 11.5817 13.5817 8 18 8C22.4183 8 26 11.5817 26 16V26"
        stroke={outerStroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M14 26V17.5C14 15.2909 15.7909 13.5 18 13.5C20.2091 13.5 22 15.2909 22 17.5V26"
        stroke="#2E6F5E"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="18" r="2.25" fill="#D96B27" />
      <path
        d="M8.5 26H27.5"
        stroke={outerStroke}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
};

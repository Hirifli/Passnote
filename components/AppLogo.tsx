import React from 'react';

interface AppLogoProps {
  size?: number;
  className?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({ size = 64, className = "" }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Background: Rounded Square with Primary Color */}
      <rect width="100" height="100" rx="24" className="fill-primary-600 dark:fill-primary-500" />
      
      {/* Shadow effect for depth */}
      <path d="M50 78L57.6 72V58.056C57.8 57.9 58 57.8 58.2 57.7L60 59L60 75L50 82L40 75V59L41.8 57.7C42 57.8 42.2 57.9 42.4 58.056V72L50 78Z" fill="black" fillOpacity="0.1"/>

      {/* Icon: Keyhole / Shield Security Metaphor */}
      <path 
        d="M50 28C41.1634 28 34 35.1634 34 44C34 50.0863 37.4022 55.3672 42.4 58.056V72L50 78L57.6 72V58.056C62.5978 55.3672 66 50.0863 66 44C66 35.1634 58.8366 28 50 28ZM50 50C46.6863 50 44 47.3137 44 44C44 40.6863 46.6863 38 50 38C53.3137 38 56 40.6863 56 44C56 47.3137 53.3137 50 50 50Z" 
        fill="white"
      />
    </svg>
  );
};
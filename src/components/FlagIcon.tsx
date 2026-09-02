import React from 'react';
import { RegionId } from '../types';

interface FlagIconProps {
  region: RegionId;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const FlagIcon: React.FC<FlagIconProps> = ({ region, className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-4 h-3 rounded-[2px]',
    md: 'w-5 h-3.5 rounded-[3px]',
    lg: 'w-6 h-4 rounded-[4px]',
  };

  const baseStyle = `inline-block shrink-0 shadow-xs border border-black/10 overflow-hidden object-cover ${sizeClasses[size]} ${className}`;

  switch (region) {
    case 'US':
      return (
        <svg viewBox="0 0 640 480" className={baseStyle} role="img" aria-label="Flag of United States">
          <g fillRule="evenodd">
            <path fill="#bd3d44" d="M0 0h640v480H0z" />
            <path stroke="#fff" strokeWidth="37" d="M0 55.4h640M0 129.2h640M0 203h640M0 277h640M0 350.8h640M0 424.6h640" />
            <path fill="#192f5d" d="M0 0h256v258.5H0z" />
            <marker id="us-star" markerHeight="6" markerWidth="6" orient="auto" refX="3" refY="3">
              <path fill="#fff" d="m3 0 0.9 2.8H6.8L4.5 4.5l0.9 2.8L3 5.5l-2.4 1.8 0.9-2.8L-0.8 2.8h2.9z" />
            </marker>
            <g fill="#fff" transform="scale(9.4)">
              <circle cx="4" cy="3" r="1.2" />
              <circle cx="12" cy="3" r="1.2" />
              <circle cx="20" cy="3" r="1.2" />
              <circle cx="8" cy="7" r="1.2" />
              <circle cx="16" cy="7" r="1.2" />
              <circle cx="24" cy="7" r="1.2" />
              <circle cx="4" cy="11" r="1.2" />
              <circle cx="12" cy="11" r="1.2" />
              <circle cx="20" cy="11" r="1.2" />
              <circle cx="8" cy="15" r="1.2" />
              <circle cx="16" cy="15" r="1.2" />
              <circle cx="24" cy="15" r="1.2" />
              <circle cx="4" cy="19" r="1.2" />
              <circle cx="12" cy="19" r="1.2" />
              <circle cx="20" cy="19" r="1.2" />
              <circle cx="8" cy="23" r="1.2" />
              <circle cx="16" cy="23" r="1.2" />
              <circle cx="24" cy="23" r="1.2" />
            </g>
          </g>
        </svg>
      );

    case 'UK':
      return (
        <svg viewBox="0 0 640 480" className={baseStyle} role="img" aria-label="Flag of United Kingdom">
          <clipPath id="uk-clip">
            <path d="M0 0v480h640V0z" />
          </clipPath>
          <g clipPath="url(#uk-clip)">
            <path fill="#012169" d="M0 0v480h640V0z" />
            <path stroke="#fff" strokeWidth="60" d="m0 0 640 480M640 0 0 480" />
            <path stroke="#c8102e" strokeWidth="40" d="m0 0 640 480M640 0 0 480" />
            <path stroke="#fff" strokeWidth="100" d="M320 0v480M0 240h640" />
            <path stroke="#c8102e" strokeWidth="60" d="M320 0v480M0 240h640" />
          </g>
        </svg>
      );

    case 'DE':
      return (
        <svg viewBox="0 0 640 480" className={baseStyle} role="img" aria-label="Flag of Germany">
          <path fill="#000" d="M0 0h640v160H0z" />
          <path fill="#d00" d="M0 160h640v160H0z" />
          <path fill="#ffce00" d="M0 320h640v160H0z" />
        </svg>
      );

    case 'AU':
      return (
        <svg viewBox="0 0 640 480" className={baseStyle} role="img" aria-label="Flag of Australia">
          <path fill="#00008b" d="M0 0h640v480H0z" />
          {/* Union Jack Canton */}
          <g transform="scale(0.5)">
            <path fill="#012169" d="M0 0v480h640V0z" />
            <path stroke="#fff" strokeWidth="60" d="m0 0 640 480M640 0 0 480" />
            <path stroke="#c8102e" strokeWidth="40" d="m0 0 640 480M640 0 0 480" />
            <path stroke="#fff" strokeWidth="100" d="M320 0v480M0 240h640" />
            <path stroke="#c8102e" strokeWidth="60" d="M320 0v480M0 240h640" />
          </g>
          {/* Commonwealth Star */}
          <circle cx="160" cy="360" r="28" fill="#fff" />
          {/* Southern Cross */}
          <circle cx="480" cy="100" r="10" fill="#fff" />
          <circle cx="560" cy="200" r="10" fill="#fff" />
          <circle cx="480" cy="380" r="12" fill="#fff" />
          <circle cx="400" cy="220" r="10" fill="#fff" />
          <circle cx="510" cy="270" r="7" fill="#fff" />
        </svg>
      );

    case 'CA':
      return (
        <svg viewBox="0 0 640 480" className={baseStyle} role="img" aria-label="Flag of Canada">
          <path fill="#d52b1e" d="M0 0h160v480H0zm480 0h160v480H480z" />
          <path fill="#fff" d="M160 0h320v480H160z" />
          {/* Red Maple Leaf */}
          <path
            fill="#d52b1e"
            d="M320 100l18 42 36-12-14 38 40 18-36 28 20 40-42-12-12 36-10-36-42 12 20-40-36-28 40-18-14-38 36 12 18-42v90h-4v36h8v-36h-4z"
          />
        </svg>
      );

    default:
      return null;
  }
};

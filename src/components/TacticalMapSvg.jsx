import React from 'react';
import { getMapPalette } from '../utils/theme';

export const DashboardMapSvg = ({
  mode,
  progress,
  highContrast,
  showUncertaintyHalo,
  theme = 'dark',
}) => {
  const palette = getMapPalette(theme, highContrast);
  const t = 0.35 + progress * 0.45;
  const vx = 40 + (275 - 40) * t;
  const vy = 330 + (65 - 330) * t;

  const haloColor =
    mode === 'gps' ? palette.gpsTrail : mode === 'dead-reckoning' ? palette.drTrail : palette.fusionHalo;
  const markerColor = mode === 'dead-reckoning' ? palette.drTrail : palette.activeRoute;

  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 360 360"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-label="Live vehicle map"
    >
      <rect width="360" height="360" fill={palette.background} />
      <path
        d="M0 60H360M0 120H360M0 180H360M0 240H360M0 300H360M60 0V360M120 0V360M180 0V360M240 0V360M300 0V360"
        stroke={palette.grid}
        strokeWidth="1"
      />
      <path
        d="M-20 260L110 210L190 150L380 80"
        stroke={palette.road}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M80 -10L140 160L240 370"
        stroke={palette.road}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M40 330L130 220L185 165L275 65"
        stroke={palette.activeRoute}
        strokeWidth="4"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      <path
        d={`M40 330L${vx.toFixed(1)} ${vy.toFixed(1)}`}
        stroke={mode === 'dead-reckoning' ? palette.drTrail : palette.gpsTrail}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={mode === 'dead-reckoning' ? '7 5' : undefined}
      />
      {showUncertaintyHalo && (
        <circle
          cx={vx}
          cy={vy}
          r={mode === 'dead-reckoning' ? 34 : 24}
          fill={haloColor}
          fillOpacity="0.16"
          stroke={haloColor}
          strokeWidth="1.4"
          strokeDasharray="3 2"
        />
      )}
      <g transform={`translate(${vx.toFixed(1)}, ${vy.toFixed(1)}) rotate(38)`}>
        <path
          d="M0 -13L10 10L0 5L-10 10L0 -13Z"
          fill={markerColor}
          stroke={palette.markerStroke}
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
};

export const LiveNavMapSvg = ({
  mode,
  progress,
  zoom,
  pan,
  highContrast,
  showUncertaintyHalo,
  theme = 'dark',
}) => {
  const palette = getMapPalette(theme, highContrast);
  const vx = 120 + progress * 140;
  const vy = 490 - progress * 310;
  const haloColor =
    mode === 'fusion' ? palette.fusionHalo : mode === 'gps' ? palette.gpsTrail : palette.drTrail;

  return (
    <svg
      className="absolute inset-0 w-full h-full transition-transform duration-300 ease-out"
      viewBox="0 0 390 680"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-label="Full-screen live navigation map"
      style={{
        transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
      }}
    >
      <rect width="390" height="680" fill={palette.background} />
      <path
        d="M0 100H390M0 200H390M0 300H390M0 400H390M0 500H390M0 600H390M95 0V680M195 0V680M295 0V680"
        stroke={palette.grid}
        strokeWidth="1"
      />
      <path
        d="M40 660L120 490L195 340L260 180L340 20"
        stroke={palette.road}
        strokeWidth="18"
        strokeLinecap="round"
      />
      <path
        d="M-10 380L195 340L400 290"
        stroke={palette.road}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d={`M40 660L120 490L${vx.toFixed(1)} ${vy.toFixed(1)}`}
        stroke={palette.activeRoute}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d={`M${vx.toFixed(1)} ${vy.toFixed(1)}L260 180L340 20`}
        stroke={palette.upcomingRoute}
        strokeWidth="4"
        strokeDasharray="8 6"
        strokeLinecap="round"
      />
      {showUncertaintyHalo && (
        <circle
          cx={vx}
          cy={vy}
          r="28"
          fill={haloColor}
          fillOpacity="0.16"
          stroke={haloColor}
          strokeWidth="1.5"
        />
      )}
      <g transform={`translate(${vx.toFixed(1)}, ${vy.toFixed(1)}) rotate(22)`}>
        <path
          d="M0 -16L12 12L0 6L-12 12L0 -16Z"
          fill={palette.activeRoute}
          stroke={palette.markerStroke}
          strokeWidth="2"
        />
      </g>
    </svg>
  );
};

export const DeadReckoningMapSvg = ({
  uncertaintyMeters,
  showUncertaintyHalo,
  highContrast,
  variant = 'card',
  zoom = 1,
  pan = { x: 0, y: 0 },
  theme = 'dark',
}) => {
  const palette = getMapPalette(theme, highContrast);
  const haloScale = Math.min(1.5, Math.max(0.7, uncertaintyMeters / 42));

  if (variant === 'fullscreen') {
    return (
      <svg
        className="absolute inset-0 w-full h-full transition-transform duration-300 ease-out"
        viewBox="0 0 390 884"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-label="Full-screen emergency location map"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
      >
        <rect width="390" height="884" fill={palette.background} />
        <path
          d="M0 140H390M0 280H390M0 420H390M0 560H390M0 700H390M95 0V884M195 0V884M295 0V884"
          stroke={palette.grid}
          strokeWidth="1"
        />
        <rect
          x="110"
          y="180"
          width="210"
          height="310"
          rx="16"
          fill={palette.tunnelFill}
          fillOpacity="0.78"
          stroke={palette.tunnelStroke}
          strokeDasharray="5 4"
        />
        <path d="M55 590L135 460" stroke={palette.gpsTrail} strokeWidth="5" strokeLinecap="round" />
        <path
          d="M135 460L245 290"
          stroke={palette.drTrail}
          strokeWidth="5"
          strokeDasharray="8 6"
          strokeLinecap="round"
        />
        <circle
          cx="135"
          cy="460"
          r="10"
          fill={palette.gpsTrail}
          stroke={palette.markerStroke}
          strokeWidth="2.5"
        />
        {showUncertaintyHalo && (
          <circle
            cx="245"
            cy="290"
            r={Math.round(64 * haloScale)}
            fill={palette.drTrail}
            fillOpacity="0.16"
            stroke={palette.drTrail}
            strokeWidth="2"
            strokeDasharray="5 4"
          />
        )}
        <g transform="translate(245, 290) rotate(34)">
          <path
            d="M0 -15L11 11L0 5L-11 11L0 -15Z"
            fill={palette.drTrail}
            stroke={palette.markerStroke}
            strokeWidth="2"
          />
        </g>
      </svg>
    );
  }

  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 360 290"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-label="Dead reckoning estimation map"
    >
      <rect width="360" height="290" fill={palette.background} />
      <path
        d="M0 72H360M0 144H360M0 216H360M90 0V290M180 0V290M270 0V290"
        stroke={palette.grid}
        strokeWidth="1"
      />
      <rect
        x="115"
        y="20"
        width="180"
        height="210"
        rx="12"
        fill={palette.tunnelFill}
        fillOpacity="0.75"
        stroke={palette.tunnelStroke}
        strokeDasharray="4 4"
      />
      <path d="M40 260L125 195" stroke={palette.gpsTrail} strokeWidth="4" strokeLinecap="round" />
      <path
        d="M125 195L235 105"
        stroke={palette.drTrail}
        strokeWidth="4"
        strokeDasharray="7 5"
        strokeLinecap="round"
      />
      <circle
        cx="125"
        cy="195"
        r="8"
        fill={palette.gpsTrail}
        stroke={palette.markerStroke}
        strokeWidth="2"
      />
      {showUncertaintyHalo && (
        <circle
          cx="235"
          cy="105"
          r={Math.round(44 * haloScale)}
          fill={palette.drTrail}
          fillOpacity="0.16"
          stroke={palette.drTrail}
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
      )}
      <g transform="translate(235, 105) rotate(42)">
        <path
          d="M0 -12L9 9L0 4L-9 9L0 -12Z"
          fill={palette.drTrail}
          stroke={palette.markerStroke}
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
};

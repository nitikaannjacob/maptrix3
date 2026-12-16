import React from 'react';
import { useNavisafe } from '../context/NavisafeContext.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';

export const AboutNavisafeScreen = () => {
  const { goBack } = useNavisafe();

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col px-page-margin py-6 gap-5">
      {/* Contextual Header */}
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => goBack('settings')}
          aria-label="Go back"
          className="w-11 h-11 rounded-md bg-surface-container-high border border-outline-variant text-on-surface inline-flex items-center justify-center shrink-0 transition-colors hover:border-primary"
        >
          <MaterialIcon name="arrow_back" className="text-[22px]" />
        </button>
        <h1 className="font-headline text-headline-md text-on-surface">About MAPTRIX</h1>
      </header>

      <main className="flex-1 flex flex-col gap-4">
        {/* Brand Summary */}
        <article className="rounded-lg bg-surface-container border border-primary/30 p-5 flex flex-col items-center text-center gap-2">
          <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-label="MAPTRIX Logo">
            <circle cx="24" cy="24" r="20" stroke="var(--color-primary-container)" strokeWidth="2" strokeDasharray="4 3" />
            <path
              d="M24 8L35 34L24 28L13 34L24 8Z"
              fill="var(--color-primary-container)"
              fillOpacity="0.2"
              stroke="var(--color-primary)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="24" cy="22" r="3" fill="var(--color-gps)" />
          </svg>
          <h2 className="font-headline text-headline-md text-on-surface">MAPTRIX</h2>
          <p className="text-label-md text-primary">Navigate Beyond Signal.</p>
          <p className="font-mono text-mono-sm text-on-surface-variant">
            Build v2.4.0 • Android GNSS-DR
          </p>
        </article>

        {/* System Architecture */}
        <article className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2.5">
          <h3 className="font-title text-title-md text-on-surface">Core Capabilities</h3>
          <p className="text-body-md text-on-surface-variant text-pretty">
            Designed for GNSS-denied environments such as highway tunnels, urban canyons, and mountain corridors. Combines GPS/NavIC fixes with 50 Hz accelerometer, gyroscope, and magnetometer telemetry using AI speed estimation and Kalman sensor fusion.
          </p>
        </article>

        {/* Project Context */}
        <article className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2">
          <h3 className="font-title text-title-md text-on-surface">
            Academic &amp; Demonstration Scope
          </h3>
          <p className="text-body-md text-on-surface-variant text-pretty">
            Developed as a third-year Computer Science &amp; Engineering mini-project and ISRO navigation demonstration prototype. Coordinates and uncertainty metrics shown in preview mode are illustrative.
          </p>
        </article>
      </main>
    </div>
  );
};

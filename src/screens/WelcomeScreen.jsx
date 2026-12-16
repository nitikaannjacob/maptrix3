import React from 'react';
import { useNavisafe } from '../context/NavisafeContext.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';
import { ThemeToggleButton } from '../components/ThemeToggleButton.jsx';

export const WelcomeScreen = () => {
  const { role, setRole, navigate } = useNavisafe();

  const handleContinue = () => {
    navigate(role === 'driver' ? 'driver-dashboard' : 'receiver-dashboard', {
      direction: 'forward',
    });
  };

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between px-page-margin py-8 gap-6">
      {/* Top Brand Header */}
      <header className="relative flex flex-col items-center text-center gap-4 pt-4">
        <div className="absolute top-0 right-0">
          <ThemeToggleButton />
        </div>
        <div className="w-20 h-20 rounded-xl bg-surface-container border border-primary/40 flex items-center justify-center shadow-lg">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-label="MAPTRIX Logo">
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
        </div>
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-display-lg-mobile text-on-surface tracking-tight">
            MAPTRIX
          </h1>
          <p className="font-title text-title-md text-primary">Navigate Beyond Signal.</p>
        </div>
        <p className="text-body-md text-on-surface-variant text-pretty max-w-prose">
          AI-powered GNSS-denied navigation and emergency location sharing. Seamless dead reckoning in tunnels paired with instant SMS breakdown assistance.
        </p>
      </header>

      {/* Role Selection Cards */}
      <main className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-label-lg text-on-surface-variant">Select your active role</h2>
          <span className="font-mono text-mono-sm text-primary">v2.4 GNSS-DR</span>
        </div>

        {/* Driver Mode Card */}
        <button
          type="button"
          onClick={() => setRole('driver')}
          onDoubleClick={() => {
            setRole('driver');
            navigate('driver-dashboard', { direction: 'forward' });
          }}
          className={`text-left rounded-lg p-5 flex items-start gap-4 transition-all duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            role === 'driver'
              ? 'bg-surface-container-high border-2 border-primary shadow-md'
              : 'bg-surface-container border border-outline-variant hover:bg-surface-container-high hover:border-primary/60'
          }`}
        >
          <div className="w-14 h-14 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
            <MaterialIcon name="directions_car" className="text-[28px]" />
          </div>
          <div className="flex-1 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-title text-title-lg text-on-surface">Driver Mode</h3>
              <MaterialIcon
                name={role === 'driver' ? 'check_circle' : 'radio_button_unchecked'}
                className={`text-[22px] ${role === 'driver' ? 'text-primary' : 'text-outline'}`}
                filled={role === 'driver'}
              />
            </div>
            <p className="text-body-md text-on-surface-variant">
              Live GPS tracking, inertial dead reckoning in tunnels, sensor fusion, and one-tap SOS dispatch.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="text-label-sm text-gps">GPS</span>
              <span className="text-outline">•</span>
              <span className="text-label-sm text-dead-reckoning">Dead Reckoning</span>
              <span className="text-outline">•</span>
              <span className="text-label-sm text-error">SOS</span>
            </div>
          </div>
        </button>

        {/* Emergency Contact Mode Card */}
        <button
          type="button"
          onClick={() => setRole('receiver')}
          onDoubleClick={() => {
            setRole('receiver');
            navigate('receiver-dashboard', { direction: 'forward' });
          }}
          className={`text-left rounded-lg p-5 flex items-start gap-4 transition-all duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            role === 'receiver'
              ? 'bg-surface-container-high border-2 border-primary shadow-md'
              : 'bg-surface-container border border-outline-variant hover:bg-surface-container-high hover:border-primary/60'
          }`}
        >
          <div className="w-14 h-14 rounded-md bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
            <MaterialIcon name="shield_person" className="text-[28px]" />
          </div>
          <div className="flex-1 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-title text-title-lg text-on-surface">Emergency Contact Mode</h3>
              <MaterialIcon
                name={role === 'receiver' ? 'check_circle' : 'radio_button_unchecked'}
                className={`text-[22px] ${role === 'receiver' ? 'text-primary' : 'text-outline'}`}
                filled={role === 'receiver'}
              />
            </div>
            <p className="text-body-md text-on-surface-variant">
              Receive breakdown alerts, inspect last GPS fixes, and view estimated driver position on map.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="text-label-sm text-secondary">SMS Receiver</span>
              <span className="text-outline">•</span>
              <span className="text-label-sm text-primary">Live Map</span>
            </div>
          </div>
        </button>
      </main>

      {/* Bottom CTA */}
      <footer className="flex flex-col gap-3 pb-2">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full min-h-[52px] px-6 py-3.5 rounded-md bg-primary-container text-on-primary-container font-label inline-flex items-center justify-center gap-2 transition-colors duration-120 hover:bg-primary active:scale-[0.99]"
        >
          <span className="text-label-lg">
            {role === 'driver' ? 'Get Started as Driver' : 'Open Emergency Monitor'}
          </span>
          <MaterialIcon name="arrow_forward" className="text-[20px]" />
        </button>
        <p className="text-label-sm text-outline text-center">
          Intelligent Navigation &amp; Emergency Assistance System
        </p>
      </footer>
    </div>
  );
};

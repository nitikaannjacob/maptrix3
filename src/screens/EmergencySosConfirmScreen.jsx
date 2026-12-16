import React from 'react';
import { formatCoord, useNavisafe } from '../context/NavisafeContext.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';

export const EmergencySosConfirmScreen = () => {
  const {
    telemetry,
    emergencyContact,
    navigate,
    goBack,
    formatUncertainty,
  } = useNavisafe();

  const isDr = telemetry.mode === 'dead-reckoning';
  const estUncertainty = isDr
    ? formatUncertainty(telemetry.drUncertaintyMeters)
    : formatUncertainty(telemetry.gpsAccuracyMeters);

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between px-page-margin py-6 gap-5">
      {/* Contextual Back Header */}
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goBack('driver-dashboard')}
          aria-label="Go back"
          className="w-11 h-11 rounded-md bg-surface-container-high border border-outline-variant text-on-surface inline-flex items-center justify-center transition-colors hover:border-primary"
        >
          <MaterialIcon name="arrow_back" className="text-[22px]" />
        </button>
        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-on-error-container border border-error/40"
        >
          <MaterialIcon name="warning" className="text-[14px]" />
          <span className="text-label-md">EMERGENCY DISPATCH</span>
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-4">
        {/* Large Red SOS Button / Hero Emblem */}
        <div className="flex flex-col items-center text-center gap-3 py-2">
          <button
            type="button"
            onClick={() => navigate('sos-preview', { direction: 'forward' })}
            className="w-28 h-28 rounded-full bg-error-bright text-on-error-bright flex flex-col items-center justify-center shadow-xl ring-8 ring-error-container transition-transform hover:scale-105 active:scale-95"
          >
            <MaterialIcon name="sos" className="text-[36px]" />
            <span className="text-label-md">TRIGGER</span>
          </button>
          <h1 className="font-headline text-headline-lg-mobile text-on-surface">
            Vehicle Breakdown?
          </h1>
          <p className="text-body-md text-on-surface-variant text-pretty max-w-prose">
            Your last verified GPS fix and current Dead Reckoning estimated location will be prepared in an SMS for your emergency contact.
          </p>
        </div>

        {/* Location & Telemetry Summary Card */}
        <article className="rounded-lg bg-surface-container border border-outline-variant p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant">
            <span className="text-label-md text-on-surface-variant">Location Status</span>
            <span
              className={`text-label-md ${
                isDr ? 'text-dead-reckoning' : 'text-gps'
              }`}
            >
              {isDr ? 'Dead Reckoning Active' : 'GPS Signal Locked'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-body-md text-on-surface-variant">Last Known GPS</span>
            <span className="font-mono text-mono-sm text-gps tabular-nums">
              {formatCoord(telemetry.lastKnownGps.lat, telemetry.lastKnownGps.lng)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-body-md text-on-surface-variant">Estimated Current</span>
            <span className="font-mono text-mono-sm text-dead-reckoning tabular-nums">
              {formatCoord(telemetry.currentPos.lat, telemetry.currentPos.lng)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-body-md text-on-surface-variant">Estimated Uncertainty</span>
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              {estUncertainty} (Illustrative)
            </span>
          </div>
        </article>

        {/* Emergency Contact Details */}
        <article className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex items-center gap-3">
          <Avatar
            src={emergencyContact.avatarUrl}
            name={emergencyContact.name}
            className="w-12 h-12 rounded-full border border-primary/40"
          />
          <div className="flex-1">
            <p className="text-label-sm text-on-surface-variant">Primary Emergency Contact</p>
            <p className="font-title text-title-md text-on-surface">{emergencyContact.name}</p>
            <p className="font-mono text-mono-sm text-primary tabular-nums">
              {emergencyContact.phone}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('emergency-contact', { direction: 'forward' })}
            className="text-label-sm text-primary px-2.5 py-1.5 rounded-md bg-surface-container-high border border-outline-variant hover:border-primary"
          >
            Edit
          </button>
        </article>
      </main>

      {/* Confirm / Cancel Actions */}
      <footer className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => navigate('sos-preview', { direction: 'forward' })}
          className="w-full min-h-[52px] px-6 py-3.5 rounded-md bg-error-bright text-on-error-bright font-label inline-flex items-center justify-center gap-2 transition-transform hover:brightness-105 active:scale-[0.99]"
        >
          <MaterialIcon name="sms" className="text-[20px]" />
          <span className="text-label-lg">Confirm SOS</span>
        </button>
        <button
          type="button"
          onClick={() => goBack('driver-dashboard')}
          className="w-full min-h-[48px] px-6 py-3 rounded-md bg-surface-container-high border border-outline-variant text-on-surface font-label inline-flex items-center justify-center gap-2 transition-colors hover:bg-surface-bright"
        >
          <span className="text-label-lg">Cancel</span>
        </button>
      </footer>
    </div>
  );
};

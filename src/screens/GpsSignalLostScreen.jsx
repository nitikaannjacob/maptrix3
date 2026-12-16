import React from 'react';
import { formatCoord, formatDuration, useNavisafe } from '../context/NavisafeContext.jsx';
import { BottomNav } from '../components/BottomNav.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';
import { DeadReckoningMapSvg } from '../components/TacticalMapSvg.jsx';

export const GpsSignalLostScreen = () => {
  const {
    telemetry,
    settings,
    preferences,
    navigate,
    restoreGpsSignal,
    formatDistKm,
    formatUncertainty,
  } = useNavisafe();

  const uncertaintyText = formatUncertainty(telemetry.drUncertaintyMeters);

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between pb-20">
      {/* Orange Warning Banner */}
      <header className="px-page-margin pt-4 flex flex-col gap-3">
        <div
          role="region"
          aria-label="GPS Signal Unavailable"
          className="rounded-md bg-dead-reckoning-container text-on-dead-reckoning-container border border-dead-reckoning/60 p-3.5 flex items-start gap-3 shadow-lg"
        >
          <MaterialIcon name="gps_off" className="text-dead-reckoning text-[24px] shrink-0 mt-0.5" />
          <div className="flex-1">
            <h1 className="font-title text-title-md">GPS SIGNAL UNAVAILABLE</h1>
            <p className="text-body-md">Switching to Intelligent Dead Reckoning.</p>
          </div>
        </div>

        {/* Status Pill & Tunnel Exit Action */}
        <div className="flex items-center justify-between gap-2">
          <span
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dead-reckoning-container text-on-dead-reckoning-container border border-dead-reckoning/40"
          >
            <span className="w-2 h-2 rounded-full bg-dead-reckoning animate-pulse" aria-hidden="true" />
            <span className="text-label-md">Position estimation active</span>
          </span>
          <button
            type="button"
            onClick={restoreGpsSignal}
            className="font-mono text-mono-sm text-on-gps-container px-2.5 py-1 rounded-full bg-gps-container/80 border border-gps/40 hover:bg-gps-container transition-colors whitespace-nowrap"
          >
            Restore GPS
          </button>
        </div>
      </header>

      {/* Map Showing Last Known GPS vs Estimated Current Position */}
      <main className="flex-1 flex flex-col gap-3 px-page-margin pt-3">
        <section className="relative rounded-lg bg-surface-container-lowest border border-dead-reckoning/40 overflow-hidden min-h-[290px] flex flex-col justify-between">
          <DeadReckoningMapSvg
            uncertaintyMeters={telemetry.drUncertaintyMeters}
            showUncertaintyHalo={preferences.showUncertaintyHalo}
            highContrast={settings.highContrastNightMap}
            variant="card"
            theme={settings.theme}
          />

          {/* Map Legend Overlay */}
          <div className="relative z-10 p-3 flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-surface-container/95 border border-gps/40 inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-gps" aria-hidden="true" />
              <span className="text-label-sm text-on-surface">Last GPS Fix</span>
            </span>
            <span className="px-2.5 py-1 rounded-full bg-surface-container/95 border border-dead-reckoning/40 inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-dead-reckoning" aria-hidden="true" />
              <span className="text-label-sm text-on-surface">
                Estimated Position ({uncertaintyText})
              </span>
            </span>
          </div>

          <div className="relative z-10 p-3">
            <div className="rounded-md bg-surface-container/95 border border-outline-variant px-3 py-2 flex items-center justify-between gap-2">
              <p className="text-label-sm text-dead-reckoning">
                Approximate position derived from IMU + speed model
              </p>
              <span className="font-mono text-mono-sm text-on-surface-variant shrink-0">
                Tunnel Zone
              </span>
            </div>
          </div>
        </section>

        {/* Dead Reckoning Telemetry Metrics */}
        <section className="grid grid-cols-3 gap-2.5">
          <article className="rounded-lg bg-surface-container border border-outline-variant p-3 text-center">
            <p className="font-title text-title-lg text-dead-reckoning tabular-nums">
              {formatDistKm(telemetry.drDistanceKm)}
            </p>
            <p className="text-label-sm text-on-surface-variant">Est. Distance</p>
          </article>
          <article className="rounded-lg bg-surface-container border border-outline-variant p-3 text-center">
            <p className="font-title text-title-lg text-on-surface tabular-nums">
              {formatDuration(telemetry.drOutageSeconds)}
            </p>
            <p className="text-label-sm text-on-surface-variant">Since GPS Fix</p>
          </article>
          <article className="rounded-lg bg-surface-container border border-outline-variant p-3 text-center">
            <p className="font-title text-title-lg text-dead-reckoning tabular-nums">
              {uncertaintyText}
            </p>
            <p className="text-label-sm text-on-surface-variant">Uncertainty</p>
          </article>
        </section>

        {/* Coordinates Comparison Card */}
        <article className="rounded-lg bg-surface-container-low border border-outline-variant p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-gps">
              Last Known GPS ({telemetry.lastGpsFixTime})
            </span>
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              {formatCoord(telemetry.lastKnownGps.lat, telemetry.lastKnownGps.lng)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant">
            <span className="text-label-md text-dead-reckoning">Estimated Current (DR)</span>
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              {formatCoord(telemetry.currentPos.lat, telemetry.currentPos.lng)}
            </span>
          </div>
        </article>

        {/* Quick SOS Action */}
        <button
          type="button"
          onClick={() => navigate('sos-confirm', { direction: 'forward' })}
          className="w-full min-h-[52px] px-6 py-3 rounded-md bg-error-bright text-on-error-bright font-label inline-flex items-center justify-center gap-2 transition-transform hover:brightness-105 active:scale-[0.99]"
        >
          <MaterialIcon name="sos" className="text-[22px]" />
          <span className="text-label-lg">Emergency SOS</span>
        </button>
      </main>

      <BottomNav variant="driver" active="navigate" />
    </div>
  );
};

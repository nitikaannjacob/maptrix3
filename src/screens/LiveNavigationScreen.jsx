import React, { useState } from 'react';
import { formatCompass, useNavisafe } from '../context/NavisafeContext.jsx';
import { BottomNav } from '../components/BottomNav.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';
import { LiveNavMapSvg } from '../components/TacticalMapSvg.jsx';

export const LiveNavigationScreen = () => {
  const {
    telemetry,
    settings,
    preferences,
    navigate,
    simulateTunnelLoss,
    showToast,
    formatSpeed,
    formatUncertainty,
  } = useNavisafe();

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const speed = formatSpeed(telemetry.speedKmh);
  const travelledLabel =
    preferences.units === 'imperial'
      ? (telemetry.distanceTravelledKm * 0.621371).toFixed(1)
      : telemetry.distanceTravelledKm.toFixed(1);
  const distUnitLabel = preferences.units === 'imperial' ? 'mi travelled' : 'km travelled';

  const handleRecenter = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    showToast('Map recentered on vehicle');
  };

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between pb-20 relative">
      {/* Full-screen Interactive Map Canvas */}
      <div className="relative flex-1 min-h-[620px] flex flex-col justify-between bg-surface-container-lowest overflow-hidden">
        <LiveNavMapSvg
          mode={telemetry.mode}
          progress={telemetry.routeProgress}
          zoom={zoom}
          pan={pan}
          highContrast={settings.highContrastNightMap}
          showUncertaintyHalo={preferences.showUncertaintyHalo}
          theme={settings.theme}
        />

        {/* Top Navigation Instruction & Mode Pill */}
        <header className="relative z-10 p-page-margin flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              role="status"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border shadow-md ${
                telemetry.mode === 'gps'
                  ? 'bg-gps-container text-on-gps-container border-gps/40'
                  : 'bg-fusion-container text-on-fusion-container border-fusion/40'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  telemetry.mode === 'gps' ? 'bg-gps' : 'bg-fusion'
                }`}
                aria-hidden="true"
              />
              <span className="text-label-md whitespace-nowrap">
                {telemetry.mode === 'gps' ? 'LIVE GPS MODE' : 'SENSOR FUSION MODE'}
              </span>
            </span>

            <button
              type="button"
              onClick={simulateTunnelLoss}
              className="px-3 py-1.5 rounded-full bg-surface-container/95 border border-outline-variant text-dead-reckoning inline-flex items-center gap-1.5 transition-colors hover:border-dead-reckoning whitespace-nowrap"
            >
              <MaterialIcon name="circle" className="text-[14px]" />
              <span className="text-label-sm">Simulate Tunnel</span>
            </button>
          </div>

          {/* Direction & Distance Card */}
          <div className="rounded-lg bg-surface-container/95 backdrop-blur-sm border border-outline-variant p-3.5 shadow-lg flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <MaterialIcon name="north_east" className="text-[28px]" />
              </div>
              <div>
                <p className="font-title text-title-lg text-on-surface">Continue NH-44 North</p>
                <p className="font-mono text-mono-sm text-primary tabular-nums">
                  Heading {formatCompass(telemetry.headingDeg)} • Tunnel in{' '}
                  {preferences.units === 'imperial'
                    ? `${Math.round(telemetry.tunnelRemainingMeters * 3.28084)} ft`
                    : `${telemetry.tunnelRemainingMeters} m`}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Right Floating Controls (SOS + Zoom + Recenter) */}
        <div className="relative z-10 px-page-margin flex justify-end">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => navigate('sos-confirm', { direction: 'forward' })}
              aria-label="Trigger Emergency SOS"
              className="w-12 h-12 rounded-full bg-error-bright text-on-error-bright flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              <MaterialIcon name="sos" className="text-[24px]" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.2).toFixed(1))))}
              aria-label="Zoom in map"
              className="w-12 h-12 rounded-full bg-surface-container/95 border border-outline-variant text-on-surface flex items-center justify-center shadow-lg transition-colors hover:border-primary"
            >
              <MaterialIcon name="add" className="text-[22px]" />
            </button>
            <button
              type="button"
              onClick={handleRecenter}
              aria-label="Recenter map"
              className="w-12 h-12 rounded-full bg-surface-container/95 border border-outline-variant text-primary flex items-center justify-center shadow-lg transition-colors hover:border-primary"
            >
              <MaterialIcon name="my_location" className="text-[22px]" />
            </button>
          </div>
        </div>

        {/* Bottom Telemetry & Small Sensor Status Panel */}
        <section className="relative z-10 p-page-margin flex flex-col gap-2.5">
          {/* Speed, Distance, GPS Accuracy */}
          <div className="rounded-lg bg-surface-container/95 backdrop-blur-sm border border-outline-variant p-3.5 shadow-lg grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="font-headline text-headline-lg-mobile text-primary tabular-nums">
                {speed.value}
              </p>
              <p className="text-label-sm text-on-surface-variant">{speed.unit}</p>
            </div>
            <div className="border-x border-outline-variant">
              <p className="font-headline text-headline-lg-mobile text-on-surface tabular-nums">
                {travelledLabel}
              </p>
              <p className="text-label-sm text-on-surface-variant">{distUnitLabel}</p>
            </div>
            <div>
              <p className="font-headline text-headline-lg-mobile text-gps tabular-nums">
                {formatUncertainty(telemetry.gpsAccuracyMeters)}
              </p>
              <p className="text-label-sm text-on-surface-variant">GPS accuracy</p>
            </div>
          </div>

          {/* Compact 4-Sensor Status Panel */}
          <div className="rounded-lg bg-surface-container-low/95 backdrop-blur-sm border border-outline-variant p-3 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-label-md text-on-surface-variant">
                Active Sensor Fusion Telemetry
              </span>
              <button
                type="button"
                onClick={() => navigate('permissions', { direction: 'forward' })}
                className="text-label-sm text-primary hover:underline"
              >
                Diagnostics
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="rounded-sm bg-surface-container p-1.5 border border-gps/30">
                <p className="text-label-sm text-on-surface">GPS</p>
                <p className="font-mono text-mono-sm text-gps">OK</p>
              </div>
              <div className="rounded-sm bg-surface-container p-1.5 border border-primary/30">
                <p className="text-label-sm text-on-surface">Accel</p>
                <p className="font-mono text-mono-sm text-primary">50Hz</p>
              </div>
              <div className="rounded-sm bg-surface-container p-1.5 border border-primary/30">
                <p className="text-label-sm text-on-surface">Gyro</p>
                <p className="font-mono text-mono-sm text-primary">50Hz</p>
              </div>
              <div className="rounded-sm bg-surface-container p-1.5 border border-primary/30">
                <p className="text-label-sm text-on-surface">Mag</p>
                <p className="font-mono text-mono-sm text-primary">Calib</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <BottomNav variant="driver" active="navigate" />
    </div>
  );
};

import React, { useState } from 'react';
import { formatCompass, formatCoord, useNavisafe } from '../context/NavisafeContext.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';
import { DeadReckoningMapSvg } from '../components/TacticalMapSvg.jsx';

export const EmergencyLocationMapScreen = () => {
  const {
    activeAlert,
    preferences,
    settings,
    goBack,
    showToast,
    formatUncertainty,
  } = useNavisafe();

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const uncertaintyText = formatUncertainty(activeAlert.uncertaintyMeters);

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface-container-lowest flex flex-col justify-between relative overflow-hidden">
      {/* Full-Screen Map SVG */}
      <DeadReckoningMapSvg
        uncertaintyMeters={activeAlert.uncertaintyMeters}
        showUncertaintyHalo={preferences.showUncertaintyHalo}
        highContrast={settings.highContrastNightMap}
        variant="fullscreen"
        zoom={zoom}
        pan={pan}
        theme={settings.theme}
      />

      {/* Top Contextual Header & Legend */}
      <header className="relative z-10 p-page-margin flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => goBack('alert-details')}
            aria-label="Back to alert details"
            className="w-11 h-11 rounded-md bg-surface-container-high border border-outline-variant text-on-surface inline-flex items-center justify-center transition-colors hover:border-primary"
          >
            <MaterialIcon name="arrow_back" className="text-[22px]" />
          </button>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-surface-container/95 border border-gps/40 inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-gps" aria-hidden="true" />
              <span className="text-label-sm text-on-surface">Actual GPS</span>
            </span>
            <span className="px-2.5 py-1 rounded-full bg-surface-container/95 border border-dead-reckoning/40 inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-dead-reckoning" aria-hidden="true" />
              <span className="text-label-sm text-on-surface">Est. Position</span>
            </span>
          </div>
        </div>

        {/* Approximate Position Warning Banner */}
        <div
          role="region"
          aria-label="Approximate position warning"
          className="rounded-md bg-dead-reckoning-container text-on-dead-reckoning-container border border-dead-reckoning/50 p-3 flex items-center gap-2.5 shadow-lg"
        >
          <MaterialIcon name="info" className="text-dead-reckoning text-[20px] shrink-0" />
          <p className="text-label-md">
            Displayed position is approximate ({uncertaintyText} uncertainty radius).
          </p>
        </div>
      </header>

      {/* Right Floating Map Controls */}
      <div className="relative z-10 px-page-margin flex justify-end">
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.2).toFixed(1))))}
            aria-label="Zoom in"
            className="w-11 h-11 rounded-full bg-surface-container/95 border border-outline-variant text-on-surface flex items-center justify-center shadow-lg hover:border-primary"
          >
            <MaterialIcon name="add" className="text-[20px]" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))}
            aria-label="Zoom out"
            className="w-11 h-11 rounded-full bg-surface-container/95 border border-outline-variant text-on-surface flex items-center justify-center shadow-lg hover:border-primary"
          >
            <MaterialIcon name="remove" className="text-[20px]" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
              showToast('Centered on estimated vehicle position');
            }}
            aria-label="Recenter map"
            className="w-11 h-11 rounded-full bg-surface-container/95 border border-outline-variant text-primary flex items-center justify-center shadow-lg hover:border-primary"
          >
            <MaterialIcon name="my_location" className="text-[20px]" />
          </button>
        </div>
      </div>

      {/* Bottom Information Card */}
      <section className="relative z-10 p-page-margin">
        <article className="rounded-lg bg-surface-container/95 backdrop-blur-sm border border-outline-variant p-4 shadow-xl flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant">
            <div>
              <h1 className="font-title text-title-md text-on-surface">
                {activeAlert.driverName} • {activeAlert.plate}
              </h1>
              <p className="font-mono text-mono-sm text-on-surface-variant">
                Last GPS Fix: {activeAlert.lastGpsFixTime}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-dead-reckoning-container text-on-dead-reckoning-container whitespace-nowrap">
              <span className="text-label-sm">GPS LOST</span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-label-sm text-on-surface-variant">Direction of Travel</p>
              <p className="font-mono text-mono-md text-primary tabular-nums">
                {formatCompass(activeAlert.headingDeg)}
              </p>
            </div>
            <div>
              <p className="text-label-sm text-on-surface-variant">Est. Coordinates</p>
              <p className="font-mono text-mono-sm text-dead-reckoning tabular-nums">
                {formatCoord(activeAlert.estimatedPos.lat, activeAlert.estimatedPos.lng)}
              </p>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
};

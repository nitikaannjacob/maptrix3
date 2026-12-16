import React, { useState } from 'react';
import { useNavisafe } from '../context/NavisafeContext.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';
import { ToggleSwitch } from '../components/ToggleSwitch.jsx';

const TIMEOUT_OPTIONS = [2.0, 3.0, 5.0];

export const NavigationPreferencesScreen = () => {
  const { preferences, updatePreferences, goBack } = useNavisafe();

  const [autoDeadReckoning, setAutoDeadReckoning] = useState(preferences.autoDeadReckoning);
  const [kalmanSensorFusion, setKalmanSensorFusion] = useState(preferences.kalmanSensorFusion);
  const [showUncertaintyHalo, setShowUncertaintyHalo] = useState(preferences.showUncertaintyHalo);
  const [units, setUnits] = useState(preferences.units);
  const [gpsTimeoutSeconds, setGpsTimeoutSeconds] = useState(preferences.gpsTimeoutSeconds);

  const cycleTimeout = () => {
    const idx = TIMEOUT_OPTIONS.indexOf(gpsTimeoutSeconds);
    const next = TIMEOUT_OPTIONS[(idx + 1) % TIMEOUT_OPTIONS.length];
    setGpsTimeoutSeconds(next);
  };

  const handleApply = () => {
    updatePreferences({
      autoDeadReckoning,
      kalmanSensorFusion,
      showUncertaintyHalo,
      units,
      gpsTimeoutSeconds,
    });
    goBack('settings');
  };

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between px-page-margin py-6 gap-5">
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
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">
            Navigation Preferences
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Dead reckoning &amp; fusion parameters
          </p>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-4">
        <ToggleSwitch
          checked={autoDeadReckoning}
          onChange={setAutoDeadReckoning}
          label="Auto Dead Reckoning"
          description="Switch automatically when GPS SNR drops."
        />

        <ToggleSwitch
          checked={kalmanSensorFusion}
          onChange={setKalmanSensorFusion}
          label="Kalman Sensor Fusion"
          description="Smoothly re-align trajectory when GPS returns."
        />

        <ToggleSwitch
          checked={showUncertaintyHalo}
          onChange={setShowUncertaintyHalo}
          label="Show Uncertainty Halo"
          description="Render ±m drift radius on map during outages."
        />

        {/* Units & Threshold Card */}
        <article className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setUnits((u) => (u === 'metric' ? 'imperial' : 'metric'))}
            className="flex items-center justify-between w-full text-left py-1 hover:opacity-90"
          >
            <span className="text-body-md text-on-surface">Speed &amp; Distance Units</span>
            <span className="font-mono text-mono-sm text-primary">
              {units === 'metric' ? 'Metric (km/h, m)' : 'Imperial (mph, ft)'}
            </span>
          </button>
          <button
            type="button"
            onClick={cycleTimeout}
            className="flex items-center justify-between w-full text-left pt-2 border-t border-outline-variant hover:opacity-90"
          >
            <span className="text-body-md text-on-surface">GPS Timeout Threshold</span>
            <span className="font-mono text-mono-sm text-dead-reckoning tabular-nums">
              {gpsTimeoutSeconds.toFixed(1)} seconds
            </span>
          </button>
        </article>
      </main>

      <footer>
        <button
          type="button"
          onClick={handleApply}
          className="w-full min-h-[52px] px-6 py-3.5 rounded-md bg-primary-container text-on-primary-container font-label inline-flex items-center justify-center gap-2 transition-colors hover:bg-primary active:scale-[0.99]"
        >
          <span className="text-label-lg">Apply Preferences</span>
        </button>
      </footer>
    </div>
  );
};

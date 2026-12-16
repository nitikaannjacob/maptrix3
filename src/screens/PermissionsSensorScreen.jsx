import React from 'react';
import { formatCompass, useNavisafe } from '../context/NavisafeContext.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';

export const PermissionsSensorScreen = () => {
  const { permissions, updatePermissions, telemetry, goBack, showToast } = useNavisafe();

  const togglePermission = (key, label) => {
    const next = !permissions[key];
    updatePermissions({ [key]: next });
    showToast(`${label} ${next ? 'granted' : 'revoked'}`);
  };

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
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">
            Permissions &amp; Sensors
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Hardware &amp; Android runtime status
          </p>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-5">
        {/* Android Permissions */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-label-md text-on-surface-variant">Android Permissions</h2>

          <button
            type="button"
            onClick={() => togglePermission('gnssLocation', 'Precise Location (GNSS)')}
            className="text-left rounded-lg bg-surface-container border border-outline-variant p-4 flex items-center justify-between gap-3 hover:border-primary/50 transition-colors"
          >
            <div>
              <p className="font-title text-title-md text-on-surface">Precise Location (GNSS)</p>
              <p className="text-body-md text-on-surface-variant">
                Required for satellite fix &amp; speed
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-label-sm whitespace-nowrap ${
                permissions.gnssLocation
                  ? 'bg-gps-container text-on-gps-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              {permissions.gnssLocation ? 'Granted' : 'Denied'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => togglePermission('motionImu', 'Physical Activity / Motion')}
            className="text-left rounded-lg bg-surface-container border border-outline-variant p-4 flex items-center justify-between gap-3 hover:border-primary/50 transition-colors"
          >
            <div>
              <p className="font-title text-title-md text-on-surface">
                Physical Activity / Motion
              </p>
              <p className="text-body-md text-on-surface-variant">Enables IMU dead reckoning</p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-label-sm whitespace-nowrap ${
                permissions.motionImu
                  ? 'bg-gps-container text-on-gps-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              {permissions.motionImu ? 'Granted' : 'Denied'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => togglePermission('smsIntent', 'SMS Intent Access')}
            className="text-left rounded-lg bg-surface-container border border-outline-variant p-4 flex items-center justify-between gap-3 hover:border-primary/50 transition-colors"
          >
            <div>
              <p className="font-title text-title-md text-on-surface">SMS Intent Access</p>
              <p className="text-body-md text-on-surface-variant">
                Prepares SOS draft for user send
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-label-sm whitespace-nowrap ${
                permissions.smsIntent
                  ? 'bg-gps-container text-on-gps-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              {permissions.smsIntent ? 'Granted' : 'Denied'}
            </span>
          </button>
        </section>

        {/* Hardware Sensor Diagnostics */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-label-md text-on-surface-variant">Onboard Sensor Telemetry</h2>
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-body-md text-on-surface">GPS / NavIC Receiver</span>
              <span
                className={`font-mono text-mono-sm tabular-nums ${
                  telemetry.mode === 'dead-reckoning' ? 'text-dead-reckoning' : 'text-gps'
                }`}
              >
                {telemetry.mode === 'dead-reckoning'
                  ? 'Tunnel Loss • 0 Sats'
                  : `Active • ${telemetry.satellites} Sats`}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-body-md text-on-surface">3-Axis Accelerometer</span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                50 Hz • {telemetry.accelMagnitude.toFixed(2)} m/s²
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-body-md text-on-surface">3-Axis Gyroscope</span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                50 Hz • {telemetry.gyroYawRate >= 0 ? '+' : ''}
                {telemetry.gyroYawRate.toFixed(2)} °/s
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-body-md text-on-surface">Magnetometer (Compass)</span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                Calibrated ({formatCompass(telemetry.magHeading)})
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

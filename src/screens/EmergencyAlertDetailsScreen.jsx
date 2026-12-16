import React from 'react';
import { formatCompass, formatCoord, useNavisafe } from '../context/NavisafeContext.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { BottomNav } from '../components/BottomNav.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';

export const EmergencyAlertDetailsScreen = () => {
  const {
    driver,
    activeAlert,
    navigate,
    toggleAlertResolved,
    showToast,
    formatDistKm,
    formatUncertainty,
  } = useNavisafe();

  const mapsUrl = `https://maps.google.com/?q=${activeAlert.estimatedPos.lat.toFixed(
    4
  )},${activeAlert.estimatedPos.lng.toFixed(4)}`;

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between pb-20">
      {/* Urgent Header */}
      <header
        className={`px-page-margin pt-4 pb-3 border-b flex items-center justify-between gap-3 ${
          activeAlert.resolved
            ? 'bg-surface-container-low text-on-surface border-outline-variant'
            : 'bg-error-container text-on-error-container border-error/40'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <MaterialIcon
            name={activeAlert.resolved ? 'verified' : 'sos'}
            className={`text-[26px] ${activeAlert.resolved ? 'text-gps' : 'text-error'}`}
          />
          <div>
            <h1 className="font-title text-title-lg">
              {activeAlert.resolved ? 'Alert Resolved' : activeAlert.title}
            </h1>
            <p className="font-mono text-mono-sm opacity-90">
              Alert ID #{activeAlert.id} • {activeAlert.timestampLabel.split('•')[1]?.trim() ?? '14:23 IST'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => toggleAlertResolved(activeAlert.id)}
          className={`px-2.5 py-1 rounded-full border text-label-sm whitespace-nowrap transition-colors ${
            activeAlert.resolved
              ? 'bg-gps-container text-on-gps-container border-gps/40'
              : 'bg-error-container text-on-error-container border-error/40 hover:bg-error/20'
          }`}
          title="Tap to toggle resolved state"
        >
          {activeAlert.resolved ? 'RESOLVED' : 'URGENT'}
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-3.5 px-page-margin pt-4">
        {/* Driver & Vehicle Card */}
        <article className="rounded-lg bg-surface-container border border-outline-variant p-4 flex items-center gap-3.5">
          <Avatar
            src={driver.avatarUrl}
            name={activeAlert.driverName}
            className={`w-14 h-14 rounded-full border-2 ${
              activeAlert.resolved ? 'border-gps' : 'border-error'
            }`}
          />
          <div className="flex-1">
            <h2 className="font-title text-title-lg text-on-surface">{activeAlert.driverName}</h2>
            <p className="text-body-md text-on-surface-variant">{activeAlert.vehicle}</p>
            <p className="font-mono text-mono-sm text-primary">{activeAlert.plate}</p>
          </div>
        </article>

        {/* Telemetry Breakdown */}
        <article className="rounded-lg bg-surface-container border border-outline-variant p-4 flex flex-col gap-3">
          <h3 className="font-title text-title-md text-on-surface pb-2 border-b border-outline-variant">
            Position &amp; Dead Reckoning Data
          </h3>

          <div className="flex items-center justify-between gap-2">
            <span className="text-body-md text-on-surface-variant">Last Known GPS</span>
            <span className="font-mono text-mono-sm text-gps tabular-nums">
              {formatCoord(activeAlert.lastGps.lat, activeAlert.lastGps.lng)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-body-md text-on-surface-variant">Estimated Current</span>
            <span className="font-mono text-mono-sm text-dead-reckoning tabular-nums">
              {formatCoord(activeAlert.estimatedPos.lat, activeAlert.estimatedPos.lng)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-body-md text-on-surface-variant">Last GPS Fix Time</span>
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              {activeAlert.lastGpsFixTime} ({activeAlert.outageLabel})
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-body-md text-on-surface-variant">Est. Uncertainty</span>
            <span className="font-mono text-mono-sm text-dead-reckoning tabular-nums">
              {formatUncertainty(activeAlert.uncertaintyMeters)} (Approximate)
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-body-md text-on-surface-variant">Direction of Travel</span>
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              {formatCompass(activeAlert.headingDeg)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-body-md text-on-surface-variant">Dist. Since GPS Loss</span>
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              {formatDistKm(activeAlert.distSinceLossKm)}
            </span>
          </div>
          {activeAlert.customNote && (
            <div className="pt-2 border-t border-outline-variant flex items-start justify-between gap-2">
              <span className="text-body-md text-on-surface-variant">Driver Note</span>
              <span className="text-body-md text-tertiary text-right">{activeAlert.customNote}</span>
            </div>
          )}
        </article>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => navigate('emergency-map', { direction: 'forward' })}
            className="w-full min-h-12 px-5 py-3 rounded-md bg-primary-container text-on-primary-container font-label inline-flex items-center justify-center gap-2 transition-colors hover:bg-primary"
          >
            <MaterialIcon name="my_location" className="text-[20px]" />
            <span className="text-label-lg">View Estimated Location</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => showToast('Opening coordinates in external Maps')}
              className="min-h-[48px] px-4 py-3 rounded-md bg-surface-container-high border border-outline-variant text-on-surface font-label inline-flex items-center justify-center gap-2 hover:border-primary transition-colors"
            >
              <MaterialIcon name="map" className="text-[18px]" />
              <span className="text-label-lg whitespace-nowrap">Open in Maps</span>
            </a>

            <a
              href={`tel:${activeAlert.driverPhone.replace(/\s+/g, '')}`}
              onClick={() => showToast(`Initiating call to ${activeAlert.driverName} (${activeAlert.driverPhone})`)}
              className="min-h-[48px] px-4 py-3 rounded-md bg-error-bright text-on-error-bright font-label inline-flex items-center justify-center gap-2 hover:brightness-105 transition-all"
            >
              <MaterialIcon name="call" className="text-[18px]" />
              <span className="text-label-lg whitespace-nowrap">Call Driver</span>
            </a>
          </div>
        </div>
      </main>

      <BottomNav variant="receiver" active="alerts" />
    </div>
  );
};

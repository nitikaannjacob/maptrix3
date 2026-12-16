import React from 'react';
import { formatCoord, useNavisafe } from '../context/NavisafeContext.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { BottomNav } from '../components/BottomNav.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';
import { ThemeToggleButton } from '../components/ThemeToggleButton.jsx';
import { getMapPalette } from '../utils/theme';

export const ReceiverDashboardScreen = () => {
  const {
    driver,
    emergencyContact,
    alerts,
    activeAlert,
    setActiveAlertId,
    navigate,
    formatUncertainty,
    settings,
  } = useNavisafe();

  const mapPalette = getMapPalette(settings.theme, settings.highContrastNightMap);
  const unresolvedCount = alerts.filter((a) => !a.resolved).length;

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between pb-20">
      {/* Top Header */}
      <header className="px-page-margin pt-4 pb-3 bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar
            src={emergencyContact.avatarUrl}
            name={emergencyContact.name}
            className="w-11 h-11 rounded-full border border-primary/50"
          />
          <div>
            <p className="text-label-md text-on-surface-variant">Emergency Contact Mode</p>
            <h1 className="font-title text-title-lg text-on-surface">
              Welcome, {emergencyContact.name}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggleButton />
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gps-container text-on-gps-container shrink-0">
            <span className="w-2 h-2 rounded-full bg-gps" aria-hidden="true" />
            <span className="text-label-sm">Active</span>
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-4 px-page-margin pt-4">
        {/* Recent Emergency Alert Banner */}
        <button
          type="button"
          onClick={() => {
            setActiveAlertId(activeAlert.id);
            navigate('alert-details', { direction: 'forward' });
          }}
          aria-label="Active Emergency Alert"
          className={`text-left rounded-lg border p-4 flex items-start gap-3 shadow-lg transition-colors ${
            activeAlert.resolved
              ? 'bg-surface-container text-on-surface border-outline-variant hover:border-primary'
              : 'bg-error-container text-on-error-container border-error/60 hover:brightness-110'
          }`}
        >
          <MaterialIcon
            name={activeAlert.resolved ? 'check_circle' : 'sos'}
            className={`text-[24px] shrink-0 mt-0.5 ${
              activeAlert.resolved ? 'text-gps' : 'text-error'
            }`}
          />
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md">
                {activeAlert.resolved ? 'Breakdown Alert Resolved' : activeAlert.title}
              </h2>
              <span className="font-mono text-mono-sm whitespace-nowrap">{activeAlert.timeAgo}</span>
            </div>
            <p className="text-body-md opacity-95">
              {activeAlert.driverName} • {activeAlert.corridor}. Tap to view estimated location.
            </p>
          </div>
          <MaterialIcon name="chevron_right" className="text-[20px] self-center" />
        </button>

        {/* Map Preview Card */}
        <section className="rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex flex-col">
          <div className="relative h-44 bg-surface-container-lowest">
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 360 180"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              aria-label="Emergency location map preview"
            >
              <rect width="360" height="180" fill={mapPalette.background} />
              <path
                d="M0 60H360M0 120H360M90 0V180M180 0V180M270 0V180"
                stroke={mapPalette.grid}
                strokeWidth="1"
              />
              <path d="M50 150L135 110" stroke={mapPalette.gpsTrail} strokeWidth="3.5" strokeLinecap="round" />
              <path
                d="M135 110L245 60"
                stroke={mapPalette.drTrail}
                strokeWidth="3.5"
                strokeDasharray="6 4"
                strokeLinecap="round"
              />
              <circle cx="135" cy="110" r="6" fill={mapPalette.gpsTrail} stroke={mapPalette.markerStroke} strokeWidth="1.5" />
              <circle
                cx="245"
                cy="60"
                r="28"
                fill={mapPalette.drTrail}
                fillOpacity="0.16"
                stroke={mapPalette.drTrail}
                strokeWidth="1.5"
                strokeDasharray="3 2"
              />
              <circle cx="245" cy="60" r="6" fill={mapPalette.drTrail} stroke={mapPalette.markerStroke} strokeWidth="1.5" />
            </svg>
            <button
              type="button"
              onClick={() => {
                setActiveAlertId(activeAlert.id);
                navigate('emergency-map', { direction: 'forward' });
              }}
              className="absolute bottom-3 right-3 px-3 py-1.5 rounded-md bg-surface-container/95 border border-outline-variant text-primary inline-flex items-center gap-1.5 hover:border-primary transition-colors"
            >
              <MaterialIcon name="map" className="text-[16px]" />
              <span className="text-label-sm">Open Full Map</span>
            </button>
          </div>
          <div className="p-3 flex items-center justify-between gap-2">
            <span className="text-label-md text-on-surface-variant">
              Est. Position ({formatUncertainty(activeAlert.uncertaintyMeters)})
            </span>
            <span className="font-mono text-mono-sm text-dead-reckoning tabular-nums">
              {formatCoord(activeAlert.estimatedPos.lat, activeAlert.estimatedPos.lng)}
            </span>
          </div>
        </section>

        {/* Registered Drivers */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">Registered Drivers</h2>
            <button
              type="button"
              onClick={() => navigate('emergency-contact', { direction: 'forward' })}
              className="text-label-md text-primary hover:underline"
            >
              + Manage
            </button>
          </div>
          <article className="rounded-lg bg-surface-container border border-outline-variant p-3.5 flex items-center gap-3">
            <Avatar
              src={driver.avatarUrl}
              name={driver.name}
              className={`w-11 h-11 rounded-full border ${
                unresolvedCount > 0 ? 'border-error/60' : 'border-gps/60'
              }`}
            />
            <div className="flex-1">
              <p className="font-title text-title-md text-on-surface">{driver.name}</p>
              <p className="font-mono text-mono-sm text-on-surface-variant">
                {driver.plateNumber} • {driver.vehicleModel}
              </p>
            </div>
            <span
              className={`text-label-sm px-2.5 py-1 rounded-full whitespace-nowrap ${
                unresolvedCount > 0
                  ? 'bg-error-container text-on-error-container'
                  : 'bg-gps-container text-on-gps-container'
              }`}
            >
              {unresolvedCount > 0 ? 'SOS Alert' : 'Safe'}
            </span>
          </article>
        </section>

        {/* Emergency History */}
        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-md text-on-surface">Emergency History</h2>
          {alerts.map((item) => (
            <div
              key={item.id}
              className="rounded-lg bg-surface-container-low border border-outline-variant p-3.5 flex items-center justify-between gap-2"
            >
              <div>
                <p className="text-body-md text-on-surface">
                  {item.corridor} SOS {item.resolved ? '(Resolved)' : ''}
                </p>
                <p className="font-mono text-mono-sm text-on-surface-variant">{item.timestampLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveAlertId(item.id);
                  navigate('alert-details', { direction: 'forward' });
                }}
                className="text-label-md text-primary px-2.5 py-1.5 rounded-sm hover:bg-surface-container-high transition-colors"
              >
                Inspect
              </button>
            </div>
          ))}
        </section>
      </main>

      <BottomNav variant="receiver" active="monitor" />
    </div>
  );
};

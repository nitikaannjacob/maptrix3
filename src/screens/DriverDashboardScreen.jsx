import React from 'react';
import { formatCoord, useNavisafe } from '../context/NavisafeContext.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { BottomNav } from '../components/BottomNav.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';
import { DashboardMapSvg } from '../components/TacticalMapSvg.jsx';
import { ThemeToggleButton } from '../components/ThemeToggleButton.jsx';

export const DriverDashboardScreen = () => {
  const {
    driver,
    telemetry,
    settings,
    preferences,
    navigate,
    setNavMode,
    startJourney,
    stopJourney,
    simulateTunnelLoss,
    formatSpeed,
    formatUncertainty,
  } = useNavisafe();

  const speed = formatSpeed(telemetry.speedKmh);
  const accuracyLabel =
    telemetry.mode === 'dead-reckoning'
      ? `${formatUncertainty(telemetry.drUncertaintyMeters)} (Estimated)`
      : `${formatUncertainty(telemetry.gpsAccuracyMeters)} (Illustrative)`;

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between pb-20">
      {/* Top Header: Greeting & Driver Profile */}
      <header className="px-page-margin pt-4 pb-3 bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('profile', { direction: 'tab' })}
            className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Open driver profile"
          >
            <Avatar
              src={driver.avatarUrl}
              name={driver.name}
              className="w-11 h-11 rounded-full border border-primary/50"
            />
          </button>
          <div>
            <p className="text-label-md text-on-surface-variant">Good afternoon, Driver</p>
            <h1 className="font-title text-title-lg text-on-surface">{driver.name}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggleButton />
          <button
            type="button"
            onClick={() => navigate('settings', { direction: 'forward' })}
            aria-label="Open settings"
            className="w-10 h-10 rounded-md bg-surface-container-high border border-outline-variant text-on-surface inline-flex items-center justify-center transition-colors hover:border-primary"
          >
            <MaterialIcon name="settings" className="text-[20px]" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-3 px-page-margin pt-3">
        {/* Navigation Mode Selector / 3-State Indicator */}
        <section
          className="flex items-center justify-between gap-1.5 bg-surface-container rounded-md p-1.5 border border-outline-variant"
          aria-label="Navigation Mode Status"
        >
          <button
            type="button"
            onClick={() => setNavMode('gps')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-label-sm transition-colors duration-120 whitespace-nowrap ${
              telemetry.mode === 'gps'
                ? 'bg-gps-container text-on-gps-container border border-gps/40'
                : 'bg-surface-container-high text-gps border border-transparent hover:border-outline-variant'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-gps shrink-0" aria-hidden="true" />
            <span>GPS MODE</span>
          </button>

          <button
            type="button"
            onClick={() => simulateTunnelLoss()}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-label-sm transition-colors duration-120 whitespace-nowrap ${
              telemetry.mode === 'dead-reckoning'
                ? 'bg-dead-reckoning-container text-on-dead-reckoning-container border border-dead-reckoning/40'
                : 'bg-surface-container-high text-dead-reckoning border border-transparent hover:border-outline-variant'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-dead-reckoning shrink-0" aria-hidden="true" />
            <span>DEAD RECKONING</span>
          </button>

          <button
            type="button"
            onClick={() => setNavMode('fusion')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-label-sm transition-colors duration-120 whitespace-nowrap ${
              telemetry.mode === 'fusion'
                ? 'bg-fusion-container text-on-fusion-container border border-fusion/40'
                : 'bg-surface-container-high text-fusion border border-transparent hover:border-outline-variant'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-fusion shrink-0" aria-hidden="true" />
            <span>FUSION</span>
          </button>
        </section>

        {/* Large Live Map Card */}
        <section className="relative rounded-lg bg-surface-container-lowest border border-outline-variant overflow-hidden min-h-[340px] flex flex-col justify-between">
          <DashboardMapSvg
            mode={telemetry.mode}
            progress={telemetry.routeProgress}
            highContrast={settings.highContrastNightMap}
            showUncertaintyHalo={preferences.showUncertaintyHalo}
            theme={settings.theme}
          />

          {/* Top Map Overlay: GPS Status & Speed */}
          <div className="relative z-10 p-3 flex items-start justify-between gap-2">
            <div className="rounded-md bg-surface-container/95 backdrop-blur-sm border border-outline-variant px-3 py-2 flex items-center gap-2">
              <MaterialIcon
                name={telemetry.mode === 'dead-reckoning' ? 'gps_off' : 'satellite_alt'}
                className={`text-[18px] ${
                  telemetry.mode === 'dead-reckoning'
                    ? 'text-dead-reckoning'
                    : telemetry.mode === 'fusion'
                    ? 'text-fusion'
                    : 'text-gps'
                }`}
              />
              <div>
                <p
                  className={`text-label-sm ${
                    telemetry.mode === 'dead-reckoning'
                      ? 'text-dead-reckoning'
                      : telemetry.mode === 'fusion'
                      ? 'text-fusion'
                      : 'text-gps'
                  }`}
                >
                  {telemetry.mode === 'dead-reckoning'
                    ? 'DR Active • 0 Sats'
                    : telemetry.mode === 'fusion'
                    ? `Fusion • ${telemetry.satellites} Sats`
                    : `GPS Locked • ${telemetry.satellites} Sats`}
                </p>
                <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {accuracyLabel}
                </p>
              </div>
            </div>
            <div className="rounded-md bg-surface-container/95 backdrop-blur-sm border border-outline-variant px-3 py-2 text-right">
              <p className="font-headline text-headline-lg-mobile text-primary tabular-nums leading-none">
                {speed.value}
              </p>
              <p className="text-label-sm text-on-surface-variant">{speed.unit}</p>
            </div>
          </div>

          {/* Bottom Map Overlay: Coordinates & Expand */}
          <div className="relative z-10 p-3 flex items-end justify-between gap-2">
            <div className="rounded-md bg-surface-container/95 backdrop-blur-sm border border-outline-variant px-3 py-1.5 flex items-center gap-2">
              {telemetry.isJourneyActive && (
                <span className="w-2 h-2 rounded-full bg-gps animate-pulse" aria-hidden="true" />
              )}
              <p className="font-mono text-mono-sm text-on-surface tabular-nums">
                {formatCoord(telemetry.currentPos.lat, telemetry.currentPos.lng)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('live-navigation', { direction: 'forward' })}
              className="w-10 h-10 rounded-md bg-surface-container-high border border-outline-variant text-primary inline-flex items-center justify-center transition-colors hover:border-primary"
              aria-label="Expand full-screen navigation"
            >
              <MaterialIcon name="open_in_full" className="text-[20px]" />
            </button>
          </div>
        </section>

        {/* Journey Controls Row */}
        <section className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              startJourney();
              navigate('live-navigation', { direction: 'forward' });
            }}
            className="min-h-[52px] px-4 py-3 rounded-md bg-primary-container text-on-primary-container font-label inline-flex items-center justify-center gap-2 transition-colors hover:bg-primary active:scale-[0.99]"
          >
            <MaterialIcon name="play_arrow" className="text-[20px]" />
            <span className="text-label-lg whitespace-nowrap">
              {telemetry.isJourneyActive ? 'Live View' : 'Start Journey'}
            </span>
          </button>

          <button
            type="button"
            onClick={stopJourney}
            className={`min-h-[52px] px-4 py-3 rounded-md border font-label inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99] ${
              telemetry.isJourneyActive
                ? 'bg-surface-container-high border-primary/50 text-on-surface hover:bg-surface-bright'
                : 'bg-surface-container-high border-outline-variant text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <MaterialIcon name="stop" className="text-[20px]" />
            <span className="text-label-lg whitespace-nowrap">Stop Journey</span>
          </button>
        </section>

        {/* Prominent SOS Emergency Button */}
        <button
          type="button"
          onClick={() => navigate('sos-confirm', { direction: 'forward' })}
          className="w-full min-h-[56px] px-6 py-3.5 rounded-md bg-error-bright text-on-error-bright font-label inline-flex items-center justify-center gap-3 shadow-lg transition-transform hover:brightness-105 active:scale-[0.99]"
        >
          <MaterialIcon name="sos" className="text-[24px]" />
          <span className="font-title text-title-md">Emergency SOS</span>
        </button>
      </main>

      <BottomNav variant="driver" active="dashboard" />
    </div>
  );
};

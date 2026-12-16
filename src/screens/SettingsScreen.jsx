import React from 'react';
import { useNavisafe } from '../context/NavisafeContext.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';
import { ToggleSwitch } from '../components/ToggleSwitch.jsx';

export const SettingsScreen = () => {
  const { settings, updateSettings, navigate, goBack, showToast } = useNavisafe();

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col px-page-margin py-6 gap-5">
      {/* Contextual Header */}
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => goBack('driver-dashboard')}
          aria-label="Go back"
          className="w-11 h-11 rounded-md bg-surface-container-high border border-outline-variant text-on-surface inline-flex items-center justify-center shrink-0 transition-colors hover:border-primary"
        >
          <MaterialIcon name="arrow_back" className="text-[22px]" />
        </button>
        <h1 className="font-headline text-headline-md text-on-surface">Settings</h1>
      </header>

      {/* Grouped Settings List */}
      <main className="flex-1 flex flex-col gap-5">
        <section className="flex flex-col gap-2.5">
          <h2 className="text-label-md text-on-surface-variant">Appearance</h2>
          <div
            role="group"
            aria-label="Color theme"
            className="grid grid-cols-2 gap-2 p-1.5 rounded-lg bg-surface-container border border-outline-variant"
          >
            <button
              type="button"
              aria-pressed={settings.theme === 'light'}
              onClick={() => {
                if (settings.theme !== 'light') {
                  updateSettings({ theme: 'light' });
                  showToast('Light mode enabled');
                }
              }}
              className={`min-h-[44px] px-3 py-2 rounded-md inline-flex items-center justify-center gap-2 text-label-md transition-colors ${
                settings.theme === 'light'
                  ? 'bg-primary-container text-on-primary-container shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <MaterialIcon name="light_mode" className="text-[18px]" />
              <span>Light Mode</span>
            </button>
            <button
              type="button"
              aria-pressed={settings.theme === 'dark'}
              onClick={() => {
                if (settings.theme !== 'dark') {
                  updateSettings({ theme: 'dark' });
                  showToast('Dark mode enabled');
                }
              }}
              className={`min-h-[44px] px-3 py-2 rounded-md inline-flex items-center justify-center gap-2 text-label-md transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-primary-container text-on-primary-container shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <MaterialIcon name="dark_mode" className="text-[18px]" />
              <span>Dark Mode</span>
            </button>
          </div>
        </section>

        <section className="flex flex-col gap-2.5">
          <h2 className="text-label-md text-on-surface-variant">Navigation &amp; Sensors</h2>
          <button
            type="button"
            onClick={() => navigate('nav-preferences', { direction: 'forward' })}
            className="text-left rounded-lg bg-surface-container border border-outline-variant p-4 flex items-center justify-between gap-3 hover:border-primary transition-colors"
          >
            <div className="flex items-center gap-3">
              <MaterialIcon name="tune" className="text-primary text-[22px]" />
              <div>
                <p className="font-title text-title-md text-on-surface">Navigation Preferences</p>
                <p className="text-body-md text-on-surface-variant">
                  Dead reckoning &amp; fusion thresholds
                </p>
              </div>
            </div>
            <MaterialIcon name="chevron_right" className="text-on-surface-variant" />
          </button>

          <button
            type="button"
            onClick={() => navigate('permissions', { direction: 'forward' })}
            className="text-left rounded-lg bg-surface-container border border-outline-variant p-4 flex items-center justify-between gap-3 hover:border-primary transition-colors"
          >
            <div className="flex items-center gap-3">
              <MaterialIcon name="verified_user" className="text-gps text-[22px]" />
              <div>
                <p className="font-title text-title-md text-on-surface">
                  Permissions &amp; Sensor Status
                </p>
                <p className="text-body-md text-on-surface-variant">
                  Location, IMU &amp; SMS permissions
                </p>
              </div>
            </div>
            <MaterialIcon name="chevron_right" className="text-on-surface-variant" />
          </button>
        </section>

        <section className="flex flex-col gap-2.5">
          <h2 className="text-label-md text-on-surface-variant">Alerts &amp; Safety</h2>
          <ToggleSwitch
            checked={settings.voiceTunnelAlerts}
            onChange={(val) => {
              updateSettings({ voiceTunnelAlerts: val });
              showToast(`Voice Tunnel Alerts ${val ? 'enabled' : 'disabled'}`);
            }}
            label="Voice Tunnel Alerts"
          />
          <ToggleSwitch
            checked={settings.highContrastNightMap}
            onChange={(val) => {
              updateSettings({ highContrastNightMap: val });
              showToast(`High-Contrast Map ${val ? 'enabled' : 'disabled'}`);
            }}
            label="High-Contrast Map"
          />
        </section>

        <section className="flex flex-col gap-2.5">
          <h2 className="text-label-md text-on-surface-variant">System</h2>
          <button
            type="button"
            onClick={() => navigate('about', { direction: 'forward' })}
            className="text-left rounded-lg bg-surface-container border border-outline-variant p-4 flex items-center justify-between gap-3 hover:border-primary transition-colors"
          >
            <div className="flex items-center gap-3">
              <MaterialIcon name="info" className="text-primary text-[22px]" />
              <div>
                <p className="font-title text-title-md text-on-surface">About MAPTRIX</p>
                <p className="text-body-md text-on-surface-variant">
                  Architecture, ISRO demo &amp; version
                </p>
              </div>
            </div>
            <MaterialIcon name="chevron_right" className="text-on-surface-variant" />
          </button>
        </section>
      </main>
    </div>
  );
};

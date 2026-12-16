import React from 'react';
import { useNavisafe } from '../context/NavisafeContext.jsx';
import { MaterialIcon } from './MaterialIcon.jsx';

export const BottomNav = ({ variant, active }) => {
  const { navigate, telemetry, alerts } = useNavisafe();
  const activeAlertsCount = alerts.filter((a) => !a.resolved).length;

  const go = (to) => {
    navigate(to, { direction: 'tab' });
  };

  if (variant === 'receiver') {
    return (
      <nav
        aria-label="Receiver Navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] bg-surface-container-low/95 backdrop-blur-md border-t border-outline-variant px-2 py-1.5 grid grid-cols-3 gap-1 z-30"
      >
        <button
          type="button"
          onClick={() => go('receiver-dashboard')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-md transition-colors duration-120 min-h-[48px] ${
            active === 'monitor'
              ? 'text-primary bg-surface-container-high'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <MaterialIcon name="shield_person" className="text-[22px]" filled={active === 'monitor'} />
          <span className="text-label-sm">Monitor</span>
        </button>

        <button
          type="button"
          onClick={() => go('alert-details')}
          className={`relative flex flex-col items-center justify-center py-1.5 rounded-md transition-colors duration-120 min-h-[48px] ${
            active === 'alerts'
              ? 'text-primary bg-surface-container-high'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <MaterialIcon name="notifications_active" className="text-[22px]" filled={active === 'alerts'} />
          {activeAlertsCount > 0 && (
            <span className="absolute top-1.5 right-7 w-2 h-2 rounded-full bg-error-bright" aria-hidden="true" />
          )}
          <span className="text-label-sm">Alerts</span>
        </button>

        <button
          type="button"
          onClick={() => go('profile')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-md transition-colors duration-120 min-h-[48px] ${
            active === 'profile'
              ? 'text-primary bg-surface-container-high'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <MaterialIcon name="person" className="text-[22px]" filled={active === 'profile'} />
          <span className="text-label-sm">Profile</span>
        </button>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Driver Navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] bg-surface-container-low/95 backdrop-blur-md border-t border-outline-variant px-2 py-1.5 grid grid-cols-4 gap-1 z-30"
    >
      <button
        type="button"
        onClick={() => go('driver-dashboard')}
        className={`flex flex-col items-center justify-center py-1.5 rounded-md transition-colors duration-120 min-h-[48px] ${
          active === 'dashboard'
            ? 'text-primary bg-surface-container-high'
            : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        <MaterialIcon name="dashboard" className="text-[22px]" filled={active === 'dashboard'} />
        <span className="text-label-sm">Dashboard</span>
      </button>

      <button
        type="button"
        onClick={() => go(telemetry.mode === 'dead-reckoning' ? 'gps-signal-lost' : 'live-navigation')}
        className={`flex flex-col items-center justify-center py-1.5 rounded-md transition-colors duration-120 min-h-[48px] ${
          active === 'navigate'
            ? 'text-primary bg-surface-container-high'
            : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        <MaterialIcon name="navigation" className="text-[22px]" filled={active === 'navigate'} />
        <span className="text-label-sm">Navigate</span>
      </button>

      <button
        type="button"
        onClick={() => go('journey-history')}
        className={`flex flex-col items-center justify-center py-1.5 rounded-md transition-colors duration-120 min-h-[48px] ${
          active === 'history'
            ? 'text-primary bg-surface-container-high'
            : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        <MaterialIcon name="history" className="text-[22px]" filled={active === 'history'} />
        <span className="text-label-sm">History</span>
      </button>

      <button
        type="button"
        onClick={() => go('profile')}
        className={`flex flex-col items-center justify-center py-1.5 rounded-md transition-colors duration-120 min-h-[48px] ${
          active === 'profile'
            ? 'text-primary bg-surface-container-high'
            : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        <MaterialIcon name="person" className="text-[22px]" filled={active === 'profile'} />
        <span className="text-label-sm">Profile</span>
      </button>
    </nav>
  );
};

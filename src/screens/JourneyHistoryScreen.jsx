import React, { useState } from 'react';
import { formatDuration, useNavisafe } from '../context/NavisafeContext.jsx';
import { BottomNav } from '../components/BottomNav.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';

export const JourneyHistoryScreen = () => {
  const { journeys, alerts, setActiveAlertId, navigate, formatDistKm } = useNavisafe();
  const [filter, setFilter] = useState('all');

  const filtered = journeys.filter((j) => (filter === 'all' ? true : j.status === filter));

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between pb-20">
      {/* Top Header */}
      <header className="px-page-margin pt-4 pb-3 bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">Journey History</h1>
          <p className="text-body-md text-on-surface-variant">GNSS-denied logs &amp; emergency dispatches</p>
        </div>
        <span className="font-mono text-mono-sm px-2.5 py-1 rounded-full bg-surface-container-high text-primary whitespace-nowrap">
          {journeys.length} Trips
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-4 px-page-margin pt-4">
        {/* Filter Segmented Control */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-surface-container border border-outline-variant">
          {['all', 'sos', 'completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`py-1.5 rounded-sm text-label-sm transition-colors capitalize ${
                filter === tab
                  ? 'bg-surface-container-high text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab === 'all' ? 'All Trips' : tab === 'sos' ? 'SOS Sent' : 'Completed'}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-lg bg-surface-container border border-outline-variant p-6 text-center text-body-md text-on-surface-variant">
            No journeys match the selected filter.
          </div>
        ) : (
          filtered.map((trip) => {
            const isSos = trip.status === 'sos';
            return (
              <article
                key={trip.id}
                className={`rounded-lg bg-surface-container border p-4 flex flex-col gap-3 ${
                  isSos ? 'border-error/40' : 'border-outline-variant'
                }`}
              >
                <header className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-title text-title-lg text-on-surface">{trip.corridor}</h2>
                    <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {trip.dateLabel} • {trip.durationMin} min
                    </p>
                  </div>
                  {isSos ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-error-container text-on-error-container shrink-0">
                      <MaterialIcon name="sos" className="text-[14px]" />
                      <span className="text-label-sm">SOS Sent</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gps-container text-on-gps-container shrink-0">
                      <span className="text-label-sm">Completed</span>
                    </span>
                  )}
                </header>

                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="rounded-sm bg-surface-container-low p-2">
                    <p className="font-title text-title-md text-on-surface tabular-nums">
                      {formatDistKm(trip.distanceKm)}
                    </p>
                    <p className="text-label-sm text-on-surface-variant">Distance</p>
                  </div>
                  <div className="rounded-sm bg-surface-container-low p-2">
                    <p
                      className={`font-title text-title-md tabular-nums ${
                        trip.outageSeconds > 0 ? 'text-dead-reckoning' : 'text-gps'
                      }`}
                    >
                      {formatDuration(trip.outageSeconds)}
                    </p>
                    <p className="text-label-sm text-on-surface-variant">Outage</p>
                  </div>
                  <div className="rounded-sm bg-surface-container-low p-2">
                    <p
                      className={`font-title text-title-md tabular-nums ${
                        trip.drDistanceKm > 0 ? 'text-dead-reckoning' : 'text-gps'
                      }`}
                    >
                      {formatDistKm(trip.drDistanceKm)}
                    </p>
                    <p className="text-label-sm text-on-surface-variant">DR Dist.</p>
                  </div>
                </div>

                <footer
                  className={`pt-2 border-t border-outline-variant flex items-center ${
                    isSos ? 'justify-between' : 'justify-end'
                  }`}
                >
                  {isSos && (
                    <span className="text-label-sm text-error">
                      Emergency SMS to {trip.sosRecipient ?? 'Priya Mehta'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (isSos) {
                        const match = alerts.find((a) => a.id === trip.alertId) ?? alerts[0];
                        if (match) setActiveAlertId(match.id);
                        navigate('emergency-map', { direction: 'forward' });
                      } else {
                        navigate('live-navigation', { direction: 'forward' });
                      }
                    }}
                    className="px-3.5 py-2 rounded-md bg-surface-container-high text-primary font-label hover:bg-surface-bright transition-colors"
                  >
                    <span className="text-label-md">View Journey</span>
                  </button>
                </footer>
              </article>
            );
          })
        )}
      </main>

      <BottomNav variant="driver" active="history" />
    </div>
  );
};

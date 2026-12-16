import React, { useState } from 'react';
import { formatCompass, formatCoord, useNavisafe } from '../context/NavisafeContext.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';

export const EmergencyMessagePreviewScreen = () => {
  const {
    driver,
    emergencyContact,
    telemetry,
    navigate,
    goBack,
    setRole,
    dispatchSosAlert,
    showToast,
    formatUncertainty,
  } = useNavisafe();

  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const isDr = telemetry.mode === 'dead-reckoning';
  const estPos = isDr ? telemetry.currentPos : telemetry.lastKnownGps;
  const uncertaintyStr = formatUncertainty(
    isDr ? telemetry.drUncertaintyMeters : telemetry.gpsAccuracyMeters
  );
  const mapsUrl = `https://maps.google.com/?q=${estPos.lat.toFixed(4)},${estPos.lng.toFixed(4)}`;

  const smsLines = [
    `SOS – Vehicle Breakdown`,
    `Driver: ${driver.name} (${driver.plateNumber})`,
    `Last Reliable GPS: ${formatCoord(telemetry.lastKnownGps.lat, telemetry.lastKnownGps.lng)}`,
    `Est. Current Location: ${formatCoord(estPos.lat, estPos.lng)}`,
    `Last GPS Fix Time: ${telemetry.lastGpsFixTime}`,
    ...(emergencyContact.includeUncertaintyRadius
      ? [`Est. Uncertainty: ${uncertaintyStr} (${isDr ? 'Dead Reckoning' : 'GNSS Lock'})`]
      : []),
    `Direction of Travel: ${formatCompass(telemetry.headingDeg)}`,
    ...(note.trim() ? [`Note: ${note.trim()}`] : []),
    mapsUrl,
  ];

  const handleCopySms = async () => {
    try {
      await navigator.clipboard.writeText(smsLines.join('\n'));
      setCopied(true);
      showToast('SMS payload copied to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('SMS draft ready to send');
    }
  };

  const handleSendSos = () => {
    const alert = dispatchSosAlert(note.trim() || undefined);
    setRole('receiver');
    showToast(`Emergency Alert #${alert.id} dispatched to ${emergencyContact.name}`);
    navigate('receiver-dashboard', { direction: 'forward' });
  };

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between px-page-margin py-6 gap-5">
      {/* Contextual Header */}
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => goBack('sos-confirm')}
          aria-label="Go back"
          className="w-11 h-11 rounded-md bg-surface-container-high border border-outline-variant text-on-surface inline-flex items-center justify-center shrink-0 transition-colors hover:border-primary"
        >
          <MaterialIcon name="arrow_back" className="text-[22px]" />
        </button>
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">Emergency SMS Preview</h1>
          <p className="text-body-md text-on-surface-variant">Review before sending via phone SMS</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-4">
        {/* Recipient Pill */}
        <div className="rounded-lg bg-surface-container border border-outline-variant p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar
              src={emergencyContact.avatarUrl}
              name={emergencyContact.name}
              className="w-10 h-10 rounded-full border border-primary/40"
            />
            <div>
              <p className="font-title text-title-md text-on-surface">{emergencyContact.name}</p>
              <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {emergencyContact.phone}
              </p>
            </div>
          </div>
          <span className="text-label-sm px-2.5 py-1 rounded-full bg-surface-container-high text-primary whitespace-nowrap">
            SMS Draft
          </span>
        </div>

        {/* SMS Body Preview Card */}
        <article className="rounded-lg bg-surface-container-lowest border border-error/40 p-4 flex flex-col gap-3 shadow-lg">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant">
            <div className="flex items-center gap-2">
              <MaterialIcon name="sos" className="text-error text-[20px]" />
              <h2 className="font-title text-title-md text-error">SOS – Vehicle Breakdown</h2>
            </div>
            <button
              type="button"
              onClick={handleCopySms}
              className="text-label-sm text-primary px-2 py-1 rounded-sm bg-surface-container hover:bg-surface-container-high transition-colors"
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="font-mono text-mono-sm text-on-surface flex flex-col gap-2 leading-relaxed">
            <p>
              Driver: {driver.name} ({driver.plateNumber})
            </p>
            <p className="text-gps">
              Last Reliable GPS: {formatCoord(telemetry.lastKnownGps.lat, telemetry.lastKnownGps.lng)}
            </p>
            <p className="text-dead-reckoning">
              Est. Current Location: {formatCoord(estPos.lat, estPos.lng)}
            </p>
            <p>Last GPS Fix Time: {telemetry.lastGpsFixTime}</p>
            {emergencyContact.includeUncertaintyRadius && (
              <p>
                Est. Uncertainty: {uncertaintyStr} ({isDr ? 'Dead Reckoning' : 'GNSS Lock'})
              </p>
            )}
            <p>Direction of Travel: {formatCompass(telemetry.headingDeg)}</p>
            {note.trim() && <p className="text-tertiary">Note: {note.trim()}</p>}
            <p className="text-primary underline break-all">{mapsUrl}</p>
          </div>
        </article>

        {/* Optional Driver Note */}
        <label className="w-full flex flex-col gap-1.5">
          <span className="text-label-md text-on-surface-variant">Optional Breakdown Note</span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Flat tire inside right shoulder lane"
            className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-surface-container-low border border-outline-variant text-on-surface placeholder:text-outline focus:border-primary focus:outline-none text-body-md"
          />
        </label>

        {/* Transparency Notice */}
        <div
          role="region"
          aria-label="Manual SMS confirmation notice"
          className="rounded-md bg-surface-container border border-outline-variant p-3.5 flex items-start gap-3"
        >
          <MaterialIcon name="info" className="text-primary text-[20px] shrink-0 mt-0.5" />
          <p className="text-body-md text-on-surface-variant">
            MAPTRIX does not send SMS automatically. Tapping below opens your Android Messages app with this text pre-filled so you can confirm sending.
          </p>
        </div>
      </main>

      {/* Action Button */}
      <footer className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={handleSendSos}
          className="w-full min-h-[52px] px-6 py-3.5 rounded-md bg-primary-container text-on-primary-container font-label inline-flex items-center justify-center gap-2 transition-colors hover:bg-primary active:scale-[0.99]"
        >
          <MaterialIcon name="sms" className="text-[20px]" />
          <span className="text-label-lg">Open SMS to Send</span>
        </button>
      </footer>
    </div>
  );
};

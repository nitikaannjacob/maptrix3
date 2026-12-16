import React, { useState } from 'react';
import { useNavisafe } from '../context/NavisafeContext.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';
import { ToggleSwitch } from '../components/ToggleSwitch.jsx';

export const EmergencyContactScreen = () => {
  const { emergencyContact, updateEmergencyContact, goBack, showToast } = useNavisafe();

  const [name, setName] = useState(emergencyContact.name);
  const [phone, setPhone] = useState(emergencyContact.phone);
  const [relationship, setRelationship] = useState(emergencyContact.relationship);
  const [includeUncertaintyRadius, setIncludeUncertaintyRadius] = useState(
    emergencyContact.includeUncertaintyRadius
  );

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      showToast('Please enter both contact name and mobile number');
      return;
    }
    updateEmergencyContact({
      ...emergencyContact,
      name: name.trim(),
      phone: phone.trim(),
      relationship: relationship.trim() || 'Primary Contact',
      includeUncertaintyRadius,
    });
    goBack('profile');
  };

  return (
    <form
      onSubmit={handleSave}
      className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between px-page-margin py-6 gap-5"
    >
      {/* Contextual Header */}
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => goBack('profile')}
          aria-label="Go back"
          className="w-11 h-11 rounded-md bg-surface-container-high border border-outline-variant text-on-surface inline-flex items-center justify-center shrink-0 transition-colors hover:border-primary"
        >
          <MaterialIcon name="arrow_back" className="text-[22px]" />
        </button>
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">Emergency Contact</h1>
          <p className="text-body-md text-on-surface-variant">Register SMS SOS recipient</p>
        </div>
      </header>

      {/* Registration Form */}
      <main className="flex-1 flex flex-col gap-4">
        <label className="w-full flex flex-col gap-1.5">
          <span className="text-label-md text-on-surface">Contact Full Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full min-h-[48px] px-3.5 py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-body-md"
          />
        </label>

        <label className="w-full flex flex-col gap-1.5">
          <span className="text-label-md text-on-surface">Mobile Number (SMS)</span>
          <div className="relative flex items-center">
            <MaterialIcon
              name="call"
              className="text-on-surface-variant text-[20px] absolute left-3.5 pointer-events-none"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="tel"
              required
              className="w-full min-h-[48px] pl-11 pr-3.5 py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-body-md font-mono"
            />
          </div>
          <span className="text-body-md text-on-surface-variant">
            Used for offline-capable SMS SOS dispatch.
          </span>
        </label>

        <label className="w-full flex flex-col gap-1.5">
          <span className="text-label-md text-on-surface">Relationship</span>
          <input
            type="text"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            className="w-full min-h-[48px] px-3.5 py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-body-md"
          />
        </label>

        <ToggleSwitch
          checked={includeUncertaintyRadius}
          onChange={setIncludeUncertaintyRadius}
          label="Include Uncertainty Radius"
          description="Attach ±m error estimate in SOS SMS."
        />
      </main>

      {/* Save CTA */}
      <footer>
        <button
          type="submit"
          className="w-full min-h-[52px] px-6 py-3.5 rounded-md bg-primary-container text-on-primary-container font-label inline-flex items-center justify-center gap-2 transition-colors hover:bg-primary active:scale-[0.99]"
        >
          <MaterialIcon name="check" className="text-[20px]" />
          <span className="text-label-lg">Save Emergency Contact</span>
        </button>
      </footer>
    </form>
  );
};

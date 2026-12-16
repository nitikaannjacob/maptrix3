import React, { useState } from 'react';
import { useNavisafe } from '../context/NavisafeContext.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { BottomNav } from '../components/BottomNav.jsx';
import { MaterialIcon } from '../components/MaterialIcon.jsx';
import { ThemeToggleButton } from '../components/ThemeToggleButton.jsx';

export const UserProfileScreen = () => {
  const { role, driver, updateDriver, emergencyContact, navigate, showToast } = useNavisafe();
  const [editingVehicle, setEditingVehicle] = useState(false);
  const [vehicleModel, setVehicleModel] = useState(driver.vehicleModel);
  const [vehicleColor, setVehicleColor] = useState(driver.vehicleColor);
  const [plateNumber, setPlateNumber] = useState(driver.plateNumber);

  const isDriver = role === 'driver';
  const displayAvatar = isDriver ? driver.avatarUrl : emergencyContact.avatarUrl;
  const displayName = isDriver ? driver.name : emergencyContact.name;
  const displayPhone = isDriver ? driver.phone : emergencyContact.phone;

  const handleSaveVehicle = () => {
    if (!vehicleModel.trim() || !plateNumber.trim()) return;
    updateDriver({
      vehicleModel: vehicleModel.trim(),
      vehicleColor: vehicleColor.trim() || 'Midnight Navy',
      plateNumber: plateNumber.trim().toUpperCase(),
    });
    setEditingVehicle(false);
    showToast('Vehicle details updated');
  };

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col justify-between pb-20">
      {/* Top Header */}
      <header className="px-page-margin pt-4 pb-3 bg-surface-container-low border-b border-outline-variant flex items-center justify-between">
        <h1 className="font-headline text-headline-md text-on-surface">Profile</h1>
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
      <main className="flex-1 flex flex-col gap-4 px-page-margin pt-5">
        {/* User Identity Card */}
        <article className="rounded-lg bg-surface-container border border-outline-variant p-4 flex items-center gap-4">
          <Avatar
            src={displayAvatar}
            name={displayName}
            className="w-16 h-16 rounded-full border-2 border-primary"
          />
          <div className="flex-1">
            <h2 className="font-title text-title-lg text-on-surface">{displayName}</h2>
            <p className="font-mono text-mono-sm text-on-surface-variant">{displayPhone}</p>
            <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary">
              <span className="text-label-sm">
                {isDriver ? 'Driver Mode Active' : 'Emergency Contact Mode Active'}
              </span>
            </span>
          </div>
        </article>

        {/* Vehicle Details */}
        <article className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-md text-on-surface">Registered Vehicle</h3>
            <button
              type="button"
              onClick={() => setEditingVehicle((e) => !e)}
              className="text-label-sm text-primary hover:underline"
            >
              {editingVehicle ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {editingVehicle ? (
            <div className="flex flex-col gap-2 pt-1">
              <input
                type="text"
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                placeholder="Vehicle Model"
                className="w-full px-3 py-2 rounded-md bg-surface-container border border-outline-variant text-on-surface text-body-md focus:border-primary focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={vehicleColor}
                  onChange={(e) => setVehicleColor(e.target.value)}
                  placeholder="Color"
                  className="w-full px-3 py-2 rounded-md bg-surface-container border border-outline-variant text-on-surface text-body-md focus:border-primary focus:outline-none"
                />
                <input
                  type="text"
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value)}
                  placeholder="Plate No."
                  className="w-full px-3 py-2 rounded-md bg-surface-container border border-outline-variant text-on-surface font-mono text-mono-sm focus:border-primary focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveVehicle}
                className="mt-1 py-2 rounded-md bg-primary-container text-on-primary-container text-label-md font-label hover:bg-primary transition-colors"
              >
                Save Vehicle
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-body-md text-on-surface-variant">Model</span>
                <span className="text-body-md text-on-surface">
                  {driver.vehicleModel} ({driver.vehicleColor})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-body-md text-on-surface-variant">Registration</span>
                <span className="font-mono text-mono-sm text-primary">{driver.plateNumber}</span>
              </div>
            </>
          )}
        </article>

        {/* Quick Links List */}
        <nav aria-label="Profile actions" className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => navigate('emergency-contact', { direction: 'forward' })}
            className="text-left rounded-lg bg-surface-container border border-outline-variant p-4 flex items-center justify-between gap-3 hover:border-primary transition-colors"
          >
            <div className="flex items-center gap-3">
              <MaterialIcon name="contact_emergency" className="text-primary text-[22px]" />
              <div>
                <p className="font-title text-title-md text-on-surface">Emergency Contacts</p>
                <p className="text-body-md text-on-surface-variant">
                  {emergencyContact.name} ({emergencyContact.phone})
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
              <MaterialIcon name="sensors" className="text-gps text-[22px]" />
              <div>
                <p className="font-title text-title-md text-on-surface">
                  Permissions &amp; Sensor Status
                </p>
                <p className="text-body-md text-on-surface-variant">
                  GPS, IMU, SMS &amp; Magnetometer
                </p>
              </div>
            </div>
            <MaterialIcon name="chevron_right" className="text-on-surface-variant" />
          </button>

          <button
            type="button"
            onClick={() => navigate('welcome', { direction: 'back' })}
            className="text-left rounded-lg bg-surface-container border border-outline-variant p-4 flex items-center justify-between gap-3 hover:border-primary transition-colors"
          >
            <div className="flex items-center gap-3">
              <MaterialIcon name="swap_horiz" className="text-secondary text-[22px]" />
              <div>
                <p className="font-title text-title-md text-on-surface">Switch User Role</p>
                <p className="text-body-md text-on-surface-variant">
                  {isDriver
                    ? 'Change to Emergency Contact Mode'
                    : 'Change to Driver Mode'}
                </p>
              </div>
            </div>
            <MaterialIcon name="chevron_right" className="text-on-surface-variant" />
          </button>
        </nav>
      </main>

      <BottomNav variant={role} active="profile" />
    </div>
  );
};

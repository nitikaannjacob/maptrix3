import React from 'react';

export const ToggleSwitch = ({ checked, onChange, label, description, id }) => {
  return (
    <div
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between gap-4 p-4 rounded-lg bg-surface-container border border-outline-variant cursor-pointer transition-colors duration-120 hover:border-primary/50"
    >
      {(label || description) && (
        <div className="flex flex-col gap-0.5">
          {label && (
            <span className="font-title text-title-md text-on-surface">{label}</span>
          )}
          {description && (
            <span className="text-body-md text-on-surface-variant">{description}</span>
          )}
        </div>
      )}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={(e) => {
          e.stopPropagation();
          onChange(!checked);
        }}
        className={`w-12 h-7 rounded-full p-1 flex items-center shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          checked ? 'bg-primary-container justify-end' : 'bg-surface-container-highest justify-start border border-outline'
        }`}
      >
        <span
          className={`w-5 h-5 rounded-full shadow transition-transform duration-150 ${
            checked ? 'bg-on-primary-container' : 'bg-on-surface-variant'
          }`}
        />
      </button>
    </div>
  );
};

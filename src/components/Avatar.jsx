import React, { useState } from 'react';

export const Avatar = ({ src, name, className = 'w-11 h-11 rounded-full' }) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (failed || !src) {
    return (
      <div
        className={`${className} bg-secondary-container text-on-secondary-container flex items-center justify-center font-title font-semibold text-sm select-none shrink-0`}
        aria-label={name}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover shrink-0`}
    />
  );
};

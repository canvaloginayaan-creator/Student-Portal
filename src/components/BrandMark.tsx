import React from 'react';

export function BrandMark({
  size = 'md',
  variant = 'accent',
}: {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'accent' | 'white';
}) {
  const dims =
    size === 'sm'
      ? 'h-8 w-8'
      : size === 'lg'
      ? 'h-16 w-16'
      : 'h-10 w-10';

  const src =
    variant === 'white' ? '/bano-qabil-logo-white.png' : '/bano-qabil-logo.png';

  return (
    <div
      className={`${dims} relative flex shrink-0 items-center justify-center transition-transform duration-300 ease-out-expo group-hover:scale-105`}
    >
      <img
        src={src}
        alt="Bano Qabil"
        className="h-full w-full object-contain select-none"
        draggable={false}
      />
    </div>
  );
}

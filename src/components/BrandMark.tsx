import React from 'react';

export function BrandMark({
  size = 'md',
  variant = 'accent',
}: {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'accent' | 'white';
}) {
  const dims =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';

  return (
    <div
      className={`${dims} relative flex shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
        variant === 'white'
          ? 'bg-white/[0.08] text-white ring-1 ring-white/20 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]'
          : 'bg-zinc-950 text-white dark:bg-white dark:text-black ring-1 ring-black/10 dark:ring-white/25 shadow-[0_0_20px_-4px_rgba(255,255,255,0.22)]'
      }`}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="h-5 w-5"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M21.5 18.8C17.2 19.6 13.4 16.4 13.4 11.9C13.4 9.5 14.6 7.4 16.5 6.1C11.3 6.5 7.2 10.8 7.2 16.1C7.2 21.6 11.7 26.1 17.2 26.1C21.2 26.1 24.7 23.7 26.2 20.3C24.8 19.4 23.2 18.5 21.5 18.8Z"
          fill="currentColor"
          fillOpacity="0.95"
        />
        <path
          d="M21.8 7.2L22.6 9.3L24.8 9.5L23.1 10.9L23.6 13.1L21.8 11.9L20 13.1L20.5 10.9L18.8 9.5L21 9.3L21.8 7.2Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

'use client';

import React, { useState } from 'react';

interface AvatarChipProps {
  src?: string;
  alt: string;
  initials: string;
  variant?: 'default' | 'featured' | 'caution' | 'danger';
}

export default function AvatarChip({
  src,
  alt,
  initials,
  variant = 'default',
}: AvatarChipProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const variantClasses =
    variant === 'featured'
      ? 'bg-[#101a3a] text-[#dce1ff]'
      : variant === 'danger'
        ? 'bg-[#FCD8D7] text-[#D32F2F]'
        : variant === 'caution'
          ? 'bg-amber-100 text-amber-900'
          : 'bg-[#f2ede7] text-[#1d1b18]';

  if (src && !imgFailed) {
    return (
      <div className="relative w-11 h-11 rounded-full overflow-hidden shrink-0 bg-[#f2ede7]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-[15px] tracking-tight shrink-0 ${variantClasses}`}
      aria-label={alt}
    >
      {initials}
    </div>
  );
}

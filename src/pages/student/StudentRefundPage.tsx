import React from 'react';
import { RotateCcw } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export function StudentRefundPage() {
  const { currentBatch } = usePortal();

  return (
    <div className="space-y-6">
      {/* Header (matches Screenshot 8) */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
          <RotateCcw className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">Refund</h1>
          <p className="text-xs text-portal-muted">
            Request and track your balance refund
          </p>
        </div>
      </div>

      {/* Centered Status Notice */}
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-portal-accentSoft text-indigo-400">
          <RotateCcw className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-base font-bold text-portal-text">
          Not eligible for a refund right now
        </h2>
        <p className="mt-1.5 text-xs text-portal-muted">
          {currentBatch
            ? 'Student is enrolled in a classroom'
            : 'Security deposit refund opens after batch completion.'}
        </p>
      </div>
    </div>
  );
}

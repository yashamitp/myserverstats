import React from 'react';

export default function SkeletonLoader({ count = 3, type = 'card' }) {
  if (type === 'card') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="bg-surface border border-line rounded-lg p-5 animate-pulse shadow-surface"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 bg-subtle rounded w-1/3" />
              <div className="h-5 bg-subtle rounded-md w-16" />
            </div>
            <div className="h-3 bg-subtle rounded w-1/2 mt-2.5" />
            <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-line">
              <div className="h-12 bg-subtle rounded-md" />
              <div className="h-12 bg-subtle rounded-md" />
              <div className="h-12 bg-subtle rounded-md" />
            </div>
            <div className="h-3 bg-subtle rounded w-1/3 mt-4" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2.5 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-12 bg-surface border border-line rounded-lg" />
      ))}
    </div>
  );
}

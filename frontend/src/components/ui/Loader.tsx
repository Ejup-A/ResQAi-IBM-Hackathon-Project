// ============================================================================
// RESQ AI - Loader Components
// Loading indicators and skeleton screens
// ============================================================================

import { Loader2 } from 'lucide-react';

// ============================================================================
// SPINNER LOADER
// ============================================================================

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Spinner = ({ size = 'md', className = '' }: SpinnerProps) => {
  const sizeStyles = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <Loader2 className={`animate-spin text-red-500 ${sizeStyles[size]} ${className}`} />
  );
};

// ============================================================================
// FULL PAGE LOADER
// ============================================================================

export const PageLoader = () => (
  <div className="fixed inset-0 bg-gray-900 flex items-center justify-center z-50">
    <div className="text-center">
      <Spinner size="lg" />
      <p className="mt-4 text-gray-400">Loading...</p>
    </div>
  </div>
);

// ============================================================================
// SKELETON LOADER
// ============================================================================

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
}

export const Skeleton = ({ className = '', variant = 'rectangular' }: SkeletonProps) => {
  const variantStyles = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };

  return (
    <div
      className={`
        animate-pulse bg-gray-700/50
        ${variantStyles[variant]}
        ${className}
      `}
    />
  );
};

// ============================================================================
// CARD SKELETON
// ============================================================================

export const CardSkeleton = () => (
  <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 space-y-4">
    <Skeleton className="h-6 w-3/4" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-5/6" />
    <div className="flex gap-2 mt-4">
      <Skeleton className="h-8 w-20" />
      <Skeleton className="h-8 w-20" />
    </div>
  </div>
);

// ============================================================================
// TABLE SKELETON
// ============================================================================

export const TableSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex gap-4">
        <Skeleton className="h-12 flex-1" />
        <Skeleton className="h-12 w-32" />
        <Skeleton className="h-12 w-24" />
      </div>
    ))}
  </div>
);

// Made with Bob

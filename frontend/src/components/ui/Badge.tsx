// ============================================================================
// RESQ AI - Badge Component
// Severity level badges with color coding
// ============================================================================

import { HTMLAttributes } from 'react';
import { SeverityLevel, IncidentStatus } from '../../types';

// ============================================================================
// TYPES
// ============================================================================

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  severity?: SeverityLevel;
  status?: IncidentStatus;
  variant?: 'default' | 'outline';
}

// ============================================================================
// COMPONENT
// ============================================================================

export const Badge = ({ 
  severity, 
  status, 
  variant = 'default',
  children, 
  className = '', 
  ...props 
}: BadgeProps) => {
  // Severity color mapping
  const severityStyles = {
    LOW: variant === 'outline' 
      ? 'border-green-500 text-green-400 bg-green-500/10' 
      : 'bg-green-500 text-white',
    MEDIUM: variant === 'outline'
      ? 'border-yellow-500 text-yellow-400 bg-yellow-500/10'
      : 'bg-yellow-500 text-white',
    HIGH: variant === 'outline'
      ? 'border-orange-500 text-orange-400 bg-orange-500/10'
      : 'bg-orange-500 text-white',
    CRITICAL: variant === 'outline'
      ? 'border-red-500 text-red-400 bg-red-500/10'
      : 'bg-red-500 text-white',
  };

  // Status color mapping
  const statusStyles = {
    REPORTED: variant === 'outline'
      ? 'border-blue-500 text-blue-400 bg-blue-500/10'
      : 'bg-blue-500 text-white',
    VERIFIED: variant === 'outline'
      ? 'border-cyan-500 text-cyan-400 bg-cyan-500/10'
      : 'bg-cyan-500 text-white',
    ASSIGNED: variant === 'outline'
      ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
      : 'bg-indigo-500 text-white',
    EN_ROUTE: variant === 'outline'
      ? 'border-amber-500 text-amber-400 bg-amber-500/10'
      : 'bg-amber-500 text-white',
    ON_SCENE: variant === 'outline'
      ? 'border-orange-500 text-orange-400 bg-orange-500/10'
      : 'bg-orange-500 text-white',
    IN_PROGRESS: variant === 'outline'
      ? 'border-yellow-500 text-yellow-400 bg-yellow-500/10'
      : 'bg-yellow-500 text-white',
    RESOLVED: variant === 'outline'
      ? 'border-green-500 text-green-400 bg-green-500/10'
      : 'bg-green-500 text-white',
    CLOSED: variant === 'outline'
      ? 'border-gray-500 text-gray-400 bg-gray-500/10'
      : 'bg-gray-500 text-white',
    FALSE_ALARM: variant === 'outline'
      ? 'border-purple-500 text-purple-400 bg-purple-500/10'
      : 'bg-purple-500 text-white',
  };

  const baseStyles = variant === 'outline' ? 'border' : '';
  const colorStyles = severity 
    ? severityStyles[severity] 
    : status 
    ? statusStyles[status] 
    : variant === 'outline'
    ? 'border-gray-500 text-gray-400 bg-gray-500/10'
    : 'bg-gray-600 text-white';

  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold
        ${baseStyles} ${colorStyles} ${className}
      `}
      {...props}
    >
      {children || severity || status}
    </span>
  );
};

// Made with Bob

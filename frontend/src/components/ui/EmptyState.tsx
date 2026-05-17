// ============================================================================
// RESQ AI - Empty State Component
// Display when no data is available
// ============================================================================

import { ReactNode } from 'react';
import { Button } from './Button';

// ============================================================================
// TYPES
// ============================================================================

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// ============================================================================
// COMPONENT
// ============================================================================

export const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
    {icon && (
      <div className="mb-4 text-gray-600">
        {icon}
      </div>
    )}
    <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
    {description && (
      <p className="text-gray-400 mb-6 max-w-md">{description}</p>
    )}
    {action && (
      <Button onClick={action.onClick}>
        {action.label}
      </Button>
    )}
  </div>
);

// Made with Bob

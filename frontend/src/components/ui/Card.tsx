// ============================================================================
// RESQ AI - Card Component
// Glassmorphism card with dark theme
// ============================================================================

import { HTMLAttributes, forwardRef } from 'react';

// ============================================================================
// TYPES
// ============================================================================

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'solid';
  hover?: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, variant = 'glass', hover = false, className = '', ...props }, ref) => {
    const variantStyles = {
      default: 'bg-gray-800 border border-gray-700',
      glass: 'bg-gray-800/50 backdrop-blur-xl border border-gray-700/50',
      solid: 'bg-gray-900 border border-gray-800',
    };

    const hoverStyles = hover ? 'hover:border-gray-600 hover:shadow-lg hover:shadow-red-500/10 transition-all duration-300' : '';

    return (
      <div
        ref={ref}
        className={`rounded-xl p-6 ${variantStyles[variant]} ${hoverStyles} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

// ============================================================================
// CARD HEADER
// ============================================================================

export const CardHeader = ({ children, className = '', ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={`mb-4 ${className}`} {...props}>
    {children}
  </div>
);

// ============================================================================
// CARD TITLE
// ============================================================================

export const CardTitle = ({ children, className = '', ...props }: HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={`text-xl font-bold text-white ${className}`} {...props}>
    {children}
  </h3>
);

// ============================================================================
// CARD CONTENT
// ============================================================================

export const CardContent = ({ children, className = '', ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={`text-gray-300 ${className}`} {...props}>
    {children}
  </div>
);

// Made with Bob

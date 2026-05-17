// ============================================================================
// RESQ AI - Constants
// Application-wide constants and configuration
// ============================================================================

import { IncidentCategory, SeverityLevel, IncidentStatus, UserRole } from '../types';

// ============================================================================
// SEVERITY COLORS
// ============================================================================

export const SEVERITY_COLORS = {
  LOW: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    border: 'border-blue-500/30',
    badge: 'bg-blue-500',
  },
  MEDIUM: {
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-400',
    border: 'border-yellow-500/30',
    badge: 'bg-yellow-500',
  },
  HIGH: {
    bg: 'bg-orange-500/10',
    text: 'text-orange-400',
    border: 'border-orange-500/30',
    badge: 'bg-orange-500',
  },
  CRITICAL: {
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    border: 'border-red-500/30',
    badge: 'bg-red-500',
  },
} as const;

// ============================================================================
// CATEGORY ICONS & COLORS
// ============================================================================

export const CATEGORY_CONFIG = {
  EARTHQUAKE: {
    icon: '🌍',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    label: 'Earthquake',
  },
  FLOOD: {
    icon: '🌊',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    label: 'Flood',
  },
  FIRE: {
    icon: '🔥',
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    label: 'Fire',
  },
  MEDICAL_EMERGENCY: {
    icon: '🏥',
    color: 'text-green-400',
    bg: 'bg-green-500/10',
    label: 'Medical Emergency',
  },
  MISSING_PERSON: {
    icon: '👤',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    label: 'Missing Person',
  },
  WAR_CONFLICT: {
    icon: '⚔️',
    color: 'text-gray-400',
    bg: 'bg-gray-500/10',
    label: 'War/Conflict',
  },
  BUILDING_COLLAPSE: {
    icon: '🏚️',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    label: 'Building Collapse',
  },
  CHEMICAL_HAZARD: {
    icon: '☢️',
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
    label: 'Chemical Hazard',
  },
  EXPLOSION: {
    icon: '💥',
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    label: 'Explosion',
  },
  OTHER: {
    icon: '⚠️',
    color: 'text-gray-400',
    bg: 'bg-gray-500/10',
    label: 'Other',
  },
} as const;

// ============================================================================
// STATUS COLORS
// ============================================================================

export const STATUS_COLORS = {
  REPORTED: {
    bg: 'bg-gray-500/10',
    text: 'text-gray-400',
    badge: 'bg-gray-500',
  },
  VERIFIED: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    badge: 'bg-blue-500',
  },
  ASSIGNED: {
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-400',
    badge: 'bg-indigo-500',
  },
  EN_ROUTE: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    badge: 'bg-amber-500',
  },
  ON_SCENE: {
    bg: 'bg-orange-500/10',
    text: 'text-orange-400',
    badge: 'bg-orange-500',
  },
  IN_PROGRESS: {
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-400',
    badge: 'bg-yellow-500',
  },
  RESOLVED: {
    bg: 'bg-green-500/10',
    text: 'text-green-400',
    badge: 'bg-green-500',
  },
  CLOSED: {
    bg: 'bg-gray-500/10',
    text: 'text-gray-400',
    badge: 'bg-gray-500',
  },
  FALSE_ALARM: {
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    badge: 'bg-red-500',
  },
} as const;

// ============================================================================
// ROLE COLORS
// ============================================================================

export const ROLE_COLORS = {
  USER: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    badge: 'bg-blue-500',
  },
  RESPONDER: {
    bg: 'bg-green-500/10',
    text: 'text-green-400',
    badge: 'bg-green-500',
  },
  ADMIN: {
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    badge: 'bg-red-500',
  },
} as const;

// ============================================================================
// AVAILABILITY STATUS STYLES
// ============================================================================

export const AVAILABILITY_COLORS = {
  AVAILABLE: {
    bg: 'bg-green-500/10',
    text: 'text-green-400',
    badge: 'bg-green-500',
    dot: 'bg-green-400',
  },
  ON_DUTY: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    badge: 'bg-blue-500',
    dot: 'bg-blue-400',
  },
  UNAVAILABLE: {
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    badge: 'bg-red-500',
    dot: 'bg-red-400',
  },
  OFF_DUTY: {
    bg: 'bg-gray-500/10',
    text: 'text-gray-400',
    badge: 'bg-gray-500',
    dot: 'bg-gray-400',
  },
  MAINTENANCE: {
    bg: 'bg-yellow-500/10',
    text: 'text-yellow-400',
    badge: 'bg-yellow-500',
    dot: 'bg-yellow-400',
  },
} as const;

// ============================================================================
// RESPONDER TYPE LABELS
// ============================================================================

export const RESPONDER_TYPE_LABELS: Record<string, string> = {
  AMBULANCE: 'Ambulance',
  FIRE_BRIGADE: 'Fire Brigade',
  POLICE: 'Police',
  RESCUE_TEAM: 'Rescue Team',
  MEDICAL_TEAM: 'Medical Team',
  MILITARY: 'Military',
  VOLUNTEER: 'Volunteer',
  NGO: 'NGO',
};

// ============================================================================
// NAVIGATION ITEMS
// ============================================================================

export const NAVIGATION_ITEMS = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    icon: 'LayoutDashboard',
    roles: ['USER', 'RESPONDER', 'ADMIN'],
  },
  {
    name: 'Incidents',
    path: '/incidents',
    icon: 'AlertTriangle',
    roles: ['USER', 'RESPONDER', 'ADMIN'],
  },
  {
    name: 'Map View',
    path: '/map',
    icon: 'Map',
    roles: ['USER', 'RESPONDER', 'ADMIN'],
  },
  {
    name: 'Reports',
    path: '/reports',
    icon: 'FileText',
    roles: ['RESPONDER', 'ADMIN'],
  },
  {
    name: 'Admin Panel',
    path: '/admin',
    icon: 'Shield',
    roles: ['ADMIN'],
  },
  {
    name: 'Settings',
    path: '/settings',
    icon: 'Settings',
    roles: ['USER', 'RESPONDER', 'ADMIN'],
  },
] as const;

// ============================================================================
// PAGINATION
// ============================================================================

export const DEFAULT_PAGE_SIZE = 20;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

// ============================================================================
// MAP CONFIGURATION
// ============================================================================

export const MAP_CONFIG = {
  defaultCenter: {
    lat: parseFloat(import.meta.env.VITE_MAP_DEFAULT_LAT || '41.9973'),
    lng: parseFloat(import.meta.env.VITE_MAP_DEFAULT_LNG || '21.4280'),
  },
  defaultZoom: parseInt(import.meta.env.VITE_MAP_DEFAULT_ZOOM || '13'),
  tileLayerUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  tileLayerAttribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
} as const;

// ============================================================================
// ANIMATION VARIANTS
// ============================================================================

export const FADE_IN_VARIANT = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const SLIDE_IN_VARIANT = {
  hidden: { x: -20, opacity: 0 },
  visible: { x: 0, opacity: 1 },
};

export const SCALE_IN_VARIANT = {
  hidden: { scale: 0.95, opacity: 0 },
  visible: { scale: 1, opacity: 1 },
};

// ============================================================================
// DATE FORMATS
// ============================================================================

export const DATE_FORMAT = 'MMM dd, yyyy';
export const TIME_FORMAT = 'HH:mm:ss';
export const DATETIME_FORMAT = 'MMM dd, yyyy HH:mm';

// ============================================================================
// VALIDATION
// ============================================================================

export const VALIDATION = {
  username: {
    minLength: 3,
    maxLength: 50,
    pattern: /^[a-zA-Z0-9_]+$/,
  },
  password: {
    minLength: 8,
    maxLength: 100,
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  phoneNumber: {
    pattern: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
  },
} as const;
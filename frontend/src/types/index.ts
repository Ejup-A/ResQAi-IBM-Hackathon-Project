// ============================================================================
// RESQ AI - Type Definitions
// Complete TypeScript types matching backend entities and DTOs
// ============================================================================

// ============================================================================
// ENUMS
// ============================================================================

export enum UserRole {
  ADMIN = 'ADMIN',
  RESPONDER = 'RESPONDER',
  CITIZEN = 'CITIZEN',
  COORDINATOR = 'COORDINATOR',
  /** @deprecated Use CITIZEN — kept for backward compatibility with persisted auth */
  USER = 'CITIZEN',
}

export enum IncidentCategory {
  EARTHQUAKE = 'EARTHQUAKE',
  FLOOD = 'FLOOD',
  FIRE = 'FIRE',
  MEDICAL_EMERGENCY = 'MEDICAL_EMERGENCY',
  MISSING_PERSON = 'MISSING_PERSON',
  WAR_CONFLICT = 'WAR_CONFLICT',
  BUILDING_COLLAPSE = 'BUILDING_COLLAPSE',
  CHEMICAL_HAZARD = 'CHEMICAL_HAZARD',
  EXPLOSION = 'EXPLOSION',
  OTHER = 'OTHER'
}

export enum IncidentPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum SeverityLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum IncidentStatus {
  REPORTED = 'REPORTED',
  VERIFIED = 'VERIFIED',
  ASSIGNED = 'ASSIGNED',
  EN_ROUTE = 'EN_ROUTE',
  ON_SCENE = 'ON_SCENE',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
  FALSE_ALARM = 'FALSE_ALARM'
}

export enum ReportType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  VOICE = 'VOICE',
  VIDEO = 'VIDEO',
  MIXED = 'MIXED'
}

export enum ReportStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  SPAM = 'SPAM',
  DUPLICATE = 'DUPLICATE',
  ASSIGNED_TO_INCIDENT = 'ASSIGNED_TO_INCIDENT'
}

// ============================================================================
// RESPONDER ENUMS — matching backend Responder.java exactly
// ============================================================================

export enum ResponderType {
  AMBULANCE = 'AMBULANCE',
  FIRE_BRIGADE = 'FIRE_BRIGADE',
  POLICE = 'POLICE',
  RESCUE_TEAM = 'RESCUE_TEAM',
  MEDICAL_TEAM = 'MEDICAL_TEAM',
  MILITARY = 'MILITARY',
  VOLUNTEER = 'VOLUNTEER',
  NGO = 'NGO'
}

export enum AvailabilityStatus {
  AVAILABLE = 'AVAILABLE',
  ON_DUTY = 'ON_DUTY',
  UNAVAILABLE = 'UNAVAILABLE',
  OFF_DUTY = 'OFF_DUTY',
  MAINTENANCE = 'MAINTENANCE'
}

export enum ResponderStatus {
  AVAILABLE = 'AVAILABLE',
  BUSY = 'BUSY',
  OFFLINE = 'OFFLINE'
}

// ============================================================================
// USER TYPES
// ============================================================================

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserResponse {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// AUTH TYPES
// ============================================================================

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phoneNumber: string;
  role?: UserRole;
}

export interface AuthResponse {
  token: string;
  role: string;
  username: string;
  type: string;
  user: UserResponse;
}

// ============================================================================
// INCIDENT TYPES
// ============================================================================

export interface Incident {
  id: string;
  title: string;
  description: string;
  category: IncidentCategory;
  severity: SeverityLevel;
  status: IncidentStatus;
  latitude: number;
  longitude: number;
  locationDescription: string;
  estimatedAffectedPeople: number;
  urgencyScore: number;
  createdById: string;
  createdByName: string;
  assignedResponderId?: string;
  assignedResponderName?: string;
  reportCount: number;
  assignedResourceCount: number;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface IncidentRequest {
  title: string;
  description: string;
  category: IncidentCategory;
  severity: SeverityLevel;
  latitude: number;
  longitude: number;
  locationDescription: string;
  estimatedAffectedPeople?: number;
}

export interface IncidentResponse extends Incident {}

// ============================================================================
// EMERGENCY REPORT TYPES
// ============================================================================

export interface EmergencyReport {
  id: string;
  content: string;
  reportType: ReportType;
  latitude: number;
  longitude: number;
  locationDescription: string;
  imageUrl?: string;
  voiceTranscription?: string;
  mediaUrl?: string;
  reporterId: string;
  reporterName: string;
  incidentId?: string;
  status: ReportStatus;
  credibilityScore: number;
  isFlagged: boolean;
  flagReason?: string;
  aiSeverityScore: number;
  aiDetectedCategory: IncidentCategory;
  aiUrgencyLevel: number;
  aiEstimatedAffected: number;
  aiAnalysisNotes?: string;
  createdAt: string;
  updatedAt: string;
  verifiedAt?: string;
}

export interface EmergencyReportRequest {
  content: string;
  reportType: ReportType;
  latitude: number;
  longitude: number;
  locationDescription: string;
  imageUrl?: string;
  voiceTranscription?: string;
  mediaUrl?: string;
}

export interface EmergencyReportResponse extends EmergencyReport {}

// ============================================================================
// RESPONDER TYPES — matching backend ResponderResponse.java exactly
// ============================================================================

export interface Responder {
  id: string;
  name: string;
  type: ResponderType;
  contactNumber: string;
  vehicleId?: string;
  status: AvailabilityStatus;
  currentLatitude?: number;
  currentLongitude?: number;
  currentLocation?: string;
  capacityLimit: number;
  currentLoad: number;
  userId?: string;
  username?: string;
  email?: string;
  assignedIncidentCount?: number;
  assignedIncidents?: unknown[];
  createdAt: string;
  updatedAt: string;
  lastActiveAt?: string;
}

export interface ResponderRequest {
  name: string;
  type: ResponderType;
  contactNumber: string;
  vehicleId?: string;
  status?: AvailabilityStatus;
  currentLatitude?: number;
  currentLongitude?: number;
  currentLocation?: string;
  capacityLimit?: number;
}

export interface ResponderResponse extends Responder {}

// ============================================================================
// AI ANALYSIS TYPES
// ============================================================================

export interface AIAnalysisResponse {
  severityScore: number;
  detectedCategory: IncidentCategory;
  urgencyLevel: number;
  estimatedAffectedPeople: number;
  analysisNotes: string;
  requiresImmediateAction: boolean;
  recommendedAction: string;
}

export interface AISummaryResponse {
  overallSummary: string;
  totalIncidents: number;
  criticalIncidents: number;
  highSeverityIncidents: number;
  totalAffectedPeople: number;
  incidentsByCategory: Record<string, number>;
  resourceStatus: string;
  urgentActions: string;
  recommendations: string;
  riskAssessment?: string;
  topEmergencyTypes?: { category: string; count: number }[];
  recommendedActions?: string[];
  averageResponseTime?: number;
}

// ============================================================================
// PAGINATION TYPES
// ============================================================================

export interface PageRequest {
  page?: number;
  size?: number;
  sort?: string;
}

export interface PageResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      sorted: boolean;
      unsorted: boolean;
      empty: boolean;
    };
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  totalPages: number;
  totalElements: number;
  last: boolean;
  size: number;
  number: number;
  sort: {
    sorted: boolean;
    unsorted: boolean;
    empty: boolean;
  };
  numberOfElements: number;
  first: boolean;
  empty: boolean;
}

// ============================================================================
// WEBSOCKET TYPES
// ============================================================================

export interface WebSocketMessage<T = any> {
  type: 'INCIDENT_CREATED' | 'INCIDENT_UPDATED' | 'REPORT_CREATED' | 'ALERT';
  payload: T;
  timestamp: string;
}

// ============================================================================
// UI STATE TYPES
// ============================================================================

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  type: 'incident' | 'report' | 'responder';
  severity?: SeverityLevel;
  category?: IncidentCategory;
  title: string;
  description?: string;
}

// ============================================================================
// DASHBOARD STATS TYPES
// ============================================================================

export interface DashboardStats {
  totalIncidents: number;
  activeIncidents: number;
  criticalIncidents: number;
  resolvedToday: number;
  totalReports: number;
  pendingReports: number;
  activeResponders: number;
  averageResponseTime: number;
}

// ============================================================================
// FILTER TYPES
// ============================================================================

export interface IncidentFilters {
  category?: IncidentCategory;
  severity?: SeverityLevel;
  status?: IncidentStatus;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface ReportFilters {
  status?: ReportStatus;
  reportType?: ReportType;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

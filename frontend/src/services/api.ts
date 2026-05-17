// ============================================================================
// RESQ AI - API Service Layer (PRODUCTION READY)
// Complete API integration with Spring Boot backend
// ============================================================================

import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  UserResponse,
  IncidentRequest,
  IncidentResponse,
  EmergencyReportRequest,
  EmergencyReportResponse,
  ResponderRequest,
  ResponderResponse,
  AIAnalysisResponse,
  AISummaryResponse,
  PageResponse,
  PageRequest,
  IncidentStatus,
  SeverityLevel,
  IncidentCategory,
  ReportStatus,
  AvailabilityStatus,
  ResponderType
} from '../types';

// ============================================================================
// API CONFIGURATION
// ============================================================================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081';
const API_PREFIX = '/api';

// ============================================================================
// AXIOS INSTANCE (FIXED: CORS + credentials)
// ============================================================================

const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}${API_PREFIX}`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
  withCredentials: false, // Set to true if backend requires credentials
});

// ============================================================================
// REQUEST INTERCEPTOR - Add JWT Token
// ============================================================================

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ============================================================================
// RESPONSE INTERCEPTOR - Handle Errors (FIXED: Safe error handling)
// ============================================================================

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Unauthorized - only clear token if we have one (prevent login page loops)
      const token = localStorage.getItem('auth_token');
      if (token) {
        localStorage.removeItem('auth_token');
        // Only redirect if not already on login page
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// ============================================================================
// AUTH API (FIXED: Null-safe responses)
// ============================================================================

export const authAPI = {
  /**
   * Register a new user
   */
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/register', data);
      return response.data;
    } catch (error) {
      console.error('[API] Register error:', error);
      throw error;
    }
  },

  /**
   * Login user
   */
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/login', data);
      return response.data;
    } catch (error) {
      console.error('[API] Login error:', error);
      throw error;
    }
  },

  /**
   * Get current user profile
   */
  getCurrentUser: async (): Promise<UserResponse> => {
    try {
      const response = await apiClient.get<UserResponse>('/auth/me');
      return response.data;
    } catch (error) {
      console.error('[API] Get current user error:', error);
      throw error;
    }
  },
};

// ============================================================================
// INCIDENTS API (FIXED: Null-safe responses, defensive programming)
// ============================================================================

export const incidentsAPI = {
  /**
   * Create a new incident
   */
  create: async (data: IncidentRequest, createdById: string): Promise<IncidentResponse> => {
    try {
      const response = await apiClient.post<IncidentResponse>(
        `/incidents?createdById=${createdById}`,
        data
      );
      return response.data;
    } catch (error) {
      console.error('[API] Create incident error:', error);
      throw error;
    }
  },

  /**
   * Get incident by ID
   */
  getById: async (id: string): Promise<IncidentResponse> => {
    try {
      const response = await apiClient.get<IncidentResponse>(`/incidents/${id}`);
      return response.data;
    } catch (error) {
      console.error('[API] Get incident by ID error:', error);
      throw error;
    }
  },

  /**
   * Get all incidents with pagination (FIXED: Safe defaults)
   */
  getAll: async (params?: PageRequest): Promise<PageResponse<IncidentResponse>> => {
    try {
      const response = await apiClient.get<PageResponse<IncidentResponse>>('/incidents', {
        params: {
          page: params?.page ?? 0,
          size: params?.size ?? 20,
          sort: params?.sort ?? 'createdAt,desc',
        },
      });
      
      // Ensure content is always an array
      if (!response.data.content) {
        response.data.content = [];
      }
      
      return response.data;
    } catch (error) {
      console.error('[API] Get all incidents error:', error);
      // Return safe empty response on error
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        number: 0,
        size: params?.size ?? 20,
        first: true,
        last: true,
        empty: true,
        numberOfElements: 0,
        pageable: {
          pageNumber: 0,
          pageSize: params?.size ?? 20,
          sort: { sorted: false, unsorted: true, empty: true },
          offset: 0,
          paged: true,
          unpaged: false,
        },
        sort: { sorted: false, unsorted: true, empty: true },
      };
    }
  },

  /**
   * Get incidents by status (FIXED: Safe defaults)
   */
  getByStatus: async (
    status: IncidentStatus,
    params?: PageRequest
  ): Promise<PageResponse<IncidentResponse>> => {
    try {
      const response = await apiClient.get<PageResponse<IncidentResponse>>(
        `/incidents/status/${status}`,
        {
          params: {
            page: params?.page ?? 0,
            size: params?.size ?? 20,
            sort: params?.sort ?? 'createdAt,desc',
          },
        }
      );
      
      if (!response.data.content) {
        response.data.content = [];
      }
      
      return response.data;
    } catch (error) {
      console.error('[API] Get incidents by status error:', error);
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        number: 0,
        size: params?.size ?? 20,
        first: true,
        last: true,
        empty: true,
        numberOfElements: 0,
        pageable: {
          pageNumber: 0,
          pageSize: params?.size ?? 20,
          sort: { sorted: false, unsorted: true, empty: true },
          offset: 0,
          paged: true,
          unpaged: false,
        },
        sort: { sorted: false, unsorted: true, empty: true },
      };
    }
  },

  /**
   * Get incidents by severity (FIXED: Safe defaults)
   */
  getBySeverity: async (
    severity: SeverityLevel,
    params?: PageRequest
  ): Promise<PageResponse<IncidentResponse>> => {
    try {
      const response = await apiClient.get<PageResponse<IncidentResponse>>(
        `/incidents/severity/${severity}`,
        {
          params: {
            page: params?.page ?? 0,
            size: params?.size ?? 20,
            sort: params?.sort ?? 'createdAt,desc',
          },
        }
      );
      
      if (!response.data.content) {
        response.data.content = [];
      }
      
      return response.data;
    } catch (error) {
      console.error('[API] Get incidents by severity error:', error);
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        number: 0,
        size: params?.size ?? 20,
        first: true,
        last: true,
        empty: true,
        numberOfElements: 0,
        pageable: {
          pageNumber: 0,
          pageSize: params?.size ?? 20,
          sort: { sorted: false, unsorted: true, empty: true },
          offset: 0,
          paged: true,
          unpaged: false,
        },
        sort: { sorted: false, unsorted: true, empty: true },
      };
    }
  },

  /**
   * Get incidents by category (FIXED: Safe defaults)
   */
  getByCategory: async (
    category: IncidentCategory,
    params?: PageRequest
  ): Promise<PageResponse<IncidentResponse>> => {
    try {
      const response = await apiClient.get<PageResponse<IncidentResponse>>(
        `/incidents/category/${category}`,
        {
          params: {
            page: params?.page ?? 0,
            size: params?.size ?? 20,
            sort: params?.sort ?? 'createdAt,desc',
          },
        }
      );
      
      if (!response.data.content) {
        response.data.content = [];
      }
      
      return response.data;
    } catch (error) {
      console.error('[API] Get incidents by category error:', error);
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        number: 0,
        size: params?.size ?? 20,
        first: true,
        last: true,
        empty: true,
        numberOfElements: 0,
        pageable: {
          pageNumber: 0,
          pageSize: params?.size ?? 20,
          sort: { sorted: false, unsorted: true, empty: true },
          offset: 0,
          paged: true,
          unpaged: false,
        },
        sort: { sorted: false, unsorted: true, empty: true },
      };
    }
  },

  /**
   * Update incident
   */
  update: async (id: string, data: IncidentRequest): Promise<IncidentResponse> => {
    try {
      const response = await apiClient.put<IncidentResponse>(`/incidents/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('[API] Update incident error:', error);
      throw error;
    }
  },

  /**
   * Assign a responder to an incident (admin)
   */
  assignResponder: async (incidentId: string, responderId: string): Promise<IncidentResponse> => {
    try {
      const response = await apiClient.patch<IncidentResponse>(
        `/incidents/${incidentId}/assign?responderId=${responderId}`
      );
      return response.data;
    } catch (error) {
      console.error('[API] Assign responder error:', error);
      throw error;
    }
  },

  /**
   * Get incidents assigned to the current responder
   */
  getMyAssigned: async (params?: PageRequest): Promise<PageResponse<IncidentResponse>> => {
    try {
      const response = await apiClient.get<PageResponse<IncidentResponse>>('/incidents/assigned/me', {
        params: {
          page: params?.page ?? 0,
          size: params?.size ?? 50,
          sort: params?.sort ?? 'updatedAt,desc',
        },
      });
      if (!response.data.content) {
        response.data.content = [];
      }
      return response.data;
    } catch (error) {
      console.error('[API] Get my assigned incidents error:', error);
      throw error;
    }
  },

  /**
   * Update incident status
   */
  updateStatus: async (id: string, status: IncidentStatus): Promise<IncidentResponse> => {
    try {
      const response = await apiClient.patch<IncidentResponse>(
        `/incidents/${id}/status?status=${status}`
      );
      return response.data;
    } catch (error) {
      console.error('[API] Update incident status error:', error);
      throw error;
    }
  },

  /**
   * Update incident severity
   */
  updateSeverity: async (id: string, severity: SeverityLevel): Promise<IncidentResponse> => {
    try {
      const response = await apiClient.patch<IncidentResponse>(
        `/incidents/${id}/severity?severity=${severity}`
      );
      return response.data;
    } catch (error) {
      console.error('[API] Update incident severity error:', error);
      throw error;
    }
  },

  /**
   * Delete incident
   */
  delete: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/incidents/${id}`);
    } catch (error) {
      console.error('[API] Delete incident error:', error);
      throw error;
    }
  },
};

// ============================================================================
// REPORTS API (FIXED: Null-safe responses)
// ============================================================================

export const reportsAPI = {
  /**
   * Create a new emergency report
   */
  create: async (
    data: EmergencyReportRequest,
    reporterId: string
  ): Promise<EmergencyReportResponse> => {
    try {
      const response = await apiClient.post<EmergencyReportResponse>(
        `/reports?reporterId=${reporterId}`,
        data
      );
      return response.data;
    } catch (error) {
      console.error('[API] Create report error:', error);
      throw error;
    }
  },

  /**
   * Get report by ID
   */
  getById: async (id: string): Promise<EmergencyReportResponse> => {
    try {
      const response = await apiClient.get<EmergencyReportResponse>(`/reports/${id}`);
      return response.data;
    } catch (error) {
      console.error('[API] Get report by ID error:', error);
      throw error;
    }
  },

  /**
   * Get all reports with pagination
   */
  getAll: async (params?: PageRequest): Promise<PageResponse<EmergencyReportResponse>> => {
    try {
      const response = await apiClient.get<PageResponse<EmergencyReportResponse>>('/reports', {
        params: {
          page: params?.page ?? 0,
          size: params?.size ?? 20,
          sort: params?.sort ?? 'createdAt,desc',
        },
      });
      
      if (!response.data.content) {
        response.data.content = [];
      }
      
      return response.data;
    } catch (error) {
      console.error('[API] Get all reports error:', error);
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        number: 0,
        size: params?.size ?? 20,
        first: true,
        last: true,
        empty: true,
        numberOfElements: 0,
        pageable: {
          pageNumber: 0,
          pageSize: params?.size ?? 20,
          sort: { sorted: false, unsorted: true, empty: true },
          offset: 0,
          paged: true,
          unpaged: false,
        },
        sort: { sorted: false, unsorted: true, empty: true },
      };
    }
  },

  /**
   * Get reports by status
   */
  getByStatus: async (
    status: ReportStatus,
    params?: PageRequest
  ): Promise<PageResponse<EmergencyReportResponse>> => {
    try {
      const response = await apiClient.get<PageResponse<EmergencyReportResponse>>(
        `/reports/status/${status}`,
        {
          params: {
            page: params?.page ?? 0,
            size: params?.size ?? 20,
            sort: params?.sort ?? 'createdAt,desc',
          },
        }
      );
      
      if (!response.data.content) {
        response.data.content = [];
      }
      
      return response.data;
    } catch (error) {
      console.error('[API] Get reports by status error:', error);
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        number: 0,
        size: params?.size ?? 20,
        first: true,
        last: true,
        empty: true,
        numberOfElements: 0,
        pageable: {
          pageNumber: 0,
          pageSize: params?.size ?? 20,
          sort: { sorted: false, unsorted: true, empty: true },
          offset: 0,
          paged: true,
          unpaged: false,
        },
        sort: { sorted: false, unsorted: true, empty: true },
      };
    }
  },

  /**
   * Update report status
   */
  updateStatus: async (id: string, status: ReportStatus): Promise<EmergencyReportResponse> => {
    try {
      const response = await apiClient.patch<EmergencyReportResponse>(
        `/reports/${id}/status?status=${status}`
      );
      return response.data;
    } catch (error) {
      console.error('[API] Update report status error:', error);
      throw error;
    }
  },

  /**
   * Delete report
   */
  delete: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/reports/${id}`);
    } catch (error) {
      console.error('[API] Delete report error:', error);
      throw error;
    }
  },
};

// ============================================================================
// RESPONDERS API (FIXED: Null-safe responses)
// ============================================================================

export const respondersAPI = {
  /**
   * Create a new responder
   */
  create: async (data: ResponderRequest): Promise<ResponderResponse> => {
    try {
      const response = await apiClient.post<ResponderResponse>('/responders', data);
      return response.data;
    } catch (error) {
      console.error('[API] Create responder error:', error);
      throw error;
    }
  },

  /**
   * Get responder profile for the authenticated user
   */
  getMe: async (): Promise<ResponderResponse> => {
    try {
      const response = await apiClient.get<ResponderResponse>('/responders/me');
      return response.data;
    } catch (error) {
      console.error('[API] Get my responder profile error:', error);
      throw error;
    }
  },

  /**
   * Get responder by ID
   */
  getById: async (id: string): Promise<ResponderResponse> => {
    try {
      const response = await apiClient.get<ResponderResponse>(`/responders/${id}`);
      return response.data;
    } catch (error) {
      console.error('[API] Get responder by ID error:', error);
      throw error;
    }
  },

  /**
   * Get all responders with pagination
   */
  getAll: async (params?: PageRequest): Promise<PageResponse<ResponderResponse>> => {
    try {
      const response = await apiClient.get<PageResponse<ResponderResponse>>('/responders', {
        params: {
          page: params?.page ?? 0,
          size: params?.size ?? 20,
          sort: params?.sort ?? 'name,asc',
        },
      });
      
      if (!response.data.content) {
        response.data.content = [];
      }
      
      return response.data;
    } catch (error) {
      console.error('[API] Get all responders error:', error);
      return {
        content: [],
        totalPages: 0,
        totalElements: 0,
        number: 0,
        size: params?.size ?? 20,
        first: true,
        last: true,
        empty: true,
        numberOfElements: 0,
        pageable: {
          pageNumber: 0,
          pageSize: params?.size ?? 20,
          sort: { sorted: false, unsorted: true, empty: true },
          offset: 0,
          paged: true,
          unpaged: false,
        },
        sort: { sorted: false, unsorted: true, empty: true },
      };
    }
  },

  /**
   * Update responder
   */
  update: async (id: string, data: ResponderRequest): Promise<ResponderResponse> => {
    try {
      const response = await apiClient.put<ResponderResponse>(`/responders/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('[API] Update responder error:', error);
      throw error;
    }
  },

  /**
   * Delete responder
   */
  delete: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/responders/${id}`);
    } catch (error) {
      console.error('[API] Delete responder error:', error);
      throw error;
    }
  },

  /**
   * Get available responders
   */
  getAvailable: async (): Promise<ResponderResponse[]> => {
    try {
      const response = await apiClient.get<ResponderResponse[]>('/responders/available');
      return response.data ?? [];
    } catch (error) {
      console.error('[API] Get available responders error:', error);
      return [];
    }
  },

  /**
   * Get responders by type
   */
  getByType: async (type: ResponderType): Promise<ResponderResponse[]> => {
    try {
      const response = await apiClient.get<ResponderResponse[]>(`/responders/type/${type}`);
      return response.data ?? [];
    } catch (error) {
      console.error('[API] Get responders by type error:', error);
      return [];
    }
  },

  /**
   * Get responders by availability status
   */
  getByStatus: async (status: AvailabilityStatus): Promise<ResponderResponse[]> => {
    try {
      const response = await apiClient.get<ResponderResponse[]>(`/responders/status/${status}`);
      return response.data ?? [];
    } catch (error) {
      console.error('[API] Get responders by status error:', error);
      return [];
    }
  },

  /**
   * Update responder availability status
   */
  updateStatus: async (id: string, status: AvailabilityStatus): Promise<ResponderResponse> => {
    try {
      const response = await apiClient.patch<ResponderResponse>(
        `/responders/${id}/status?status=${status}`
      );
      return response.data;
    } catch (error) {
      console.error('[API] Update responder status error:', error);
      throw error;
    }
  },

  /**
   * Update responder location
   */
  updateLocation: async (
    id: string,
    latitude: number,
    longitude: number,
    location: string
  ): Promise<ResponderResponse> => {
    try {
      const response = await apiClient.patch<ResponderResponse>(
        `/responders/${id}/location?latitude=${latitude}&longitude=${longitude}&location=${encodeURIComponent(location)}`
      );
      return response.data;
    } catch (error) {
      console.error('[API] Update responder location error:', error);
      throw error;
    }
  },
};

// ============================================================================
// AI API (FIXED: Null-safe responses)
// ============================================================================

export const aiAPI = {
  /**
   * Generate operational summary for dashboard
   */
  generateSummary: async (): Promise<AISummaryResponse | null> => {
    try {
      const response = await apiClient.get<AISummaryResponse>('/ai/summarize');
      return response.data;
    } catch (error) {
      console.error('[API] Generate AI summary error:', error);
      // Return null instead of throwing to allow dashboard to continue
      return null;
    }
  },
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Set authentication token
 */
export const setAuthToken = (token: string): void => {
  localStorage.setItem('auth_token', token);
};

/**
 * Remove authentication token
 */
export const removeAuthToken = (): void => {
  localStorage.removeItem('auth_token');
};

/**
 * Get authentication token
 */
export const getAuthToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return !!getAuthToken();
};

// ============================================================================
// ERROR HANDLER
// ============================================================================

export const handleAPIError = (error: any): string => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string }>;
    return axiosError.response?.data?.message || axiosError.message || 'An error occurred';
  }
  return error?.message || 'An unexpected error occurred';
};

// ============================================================================
// EXPORT DEFAULT API CLIENT
// ============================================================================

export default apiClient;

// Made with Bob

// ============================================================================
// RESQ AI - WebSocket Service (PRODUCTION READY)
// Real-time communication using STOMP over WebSocket
// ============================================================================

import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import type { WebSocketMessage, IncidentResponse, EmergencyReportResponse } from '../types';

// ============================================================================
// WEBSOCKET CONFIGURATION
// ============================================================================

const WS_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081';
const WS_ENDPOINT = '/ws';
const RECONNECT_DELAY = 5000;
const MAX_RECONNECT_ATTEMPTS = 10;

// ============================================================================
// WEBSOCKET CLIENT CLASS (FIXED: Connection lifecycle, race conditions)
// ============================================================================

class WebSocketService {
  private client: Client | null = null;
  private subscriptions: Map<string, StompSubscription> = new Map();
  private isConnecting = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = MAX_RECONNECT_ATTEMPTS;
  private connectionPromise: Promise<void> | null = null;
  private pendingSubscriptions: Array<() => void> = [];

  /**
   * Connect to WebSocket server (FIXED: Single connection, proper promise handling)
   */
  connect(token?: string): Promise<void> {
    // Return existing connection promise if already connecting
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    // Already connected
    if (this.client?.connected) {
      return Promise.resolve();
    }

    // Create new connection promise
    this.connectionPromise = new Promise((resolve, reject) => {
      if (this.isConnecting) {
        reject(new Error('Connection already in progress'));
        return;
      }

      this.isConnecting = true;

      try {
        // Create SockJS instance
        const socket = new SockJS(`${WS_BASE_URL}${WS_ENDPOINT}`);

        // Create STOMP client
        this.client = new Client({
          webSocketFactory: () => socket as any,
          connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
          debug: (str) => {
            if (import.meta.env.DEV) {
              console.log('[WebSocket Debug]', str);
            }
          },
          reconnectDelay: RECONNECT_DELAY,
          heartbeatIncoming: 4000,
          heartbeatOutgoing: 4000,
        });

        // Connection success handler
        this.client.onConnect = () => {
          console.log('[WebSocket] Connected successfully');
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          this.connectionPromise = null;
          
          // Process pending subscriptions
          this.processPendingSubscriptions();
          
          resolve();
        };

        // Connection error handler
        this.client.onStompError = (frame) => {
          console.error('[WebSocket] STOMP error:', frame.headers['message']);
          console.error('[WebSocket] Error details:', frame.body);
          this.isConnecting = false;
          this.connectionPromise = null;
          // Don't reject - allow app to continue without WebSocket
          resolve();
        };

        // WebSocket error handler
        this.client.onWebSocketError = (event) => {
          console.error('[WebSocket] WebSocket error:', event);
          this.isConnecting = false;
          this.connectionPromise = null;
          // Don't reject - allow app to continue without WebSocket
          resolve();
        };

        // Disconnect handler
        this.client.onDisconnect = () => {
          console.log('[WebSocket] Disconnected');
          this.isConnecting = false;
          this.connectionPromise = null;
        };

        // Activate the client
        this.client.activate();
      } catch (error) {
        console.error('[WebSocket] Failed to initialize:', error);
        this.isConnecting = false;
        this.connectionPromise = null;
        // Resolve instead of reject to allow app to continue
        resolve();
      }
    });

    return this.connectionPromise;
  }

  /**
   * Process pending subscriptions after connection is established
   */
  private processPendingSubscriptions(): void {
    if (this.client?.connected && this.pendingSubscriptions.length > 0) {
      console.log(`[WebSocket] Processing ${this.pendingSubscriptions.length} pending subscriptions`);
      this.pendingSubscriptions.forEach(subscribe => subscribe());
      this.pendingSubscriptions = [];
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    if (this.client) {
      // Unsubscribe from all topics
      this.subscriptions.forEach((subscription) => {
        try {
          subscription.unsubscribe();
        } catch (error) {
          console.error('[WebSocket] Error unsubscribing:', error);
        }
      });
      this.subscriptions.clear();

      // Clear pending subscriptions
      this.pendingSubscriptions = [];

      // Deactivate client
      try {
        this.client.deactivate();
      } catch (error) {
        console.error('[WebSocket] Error deactivating client:', error);
      }
      
      this.client = null;
      this.connectionPromise = null;
      console.log('[WebSocket] Disconnected and cleaned up');
    }
  }

  /**
   * Subscribe to incident updates (FIXED: Wait for connection before subscribing)
   */
  subscribeToIncidents(
    callback: (incident: IncidentResponse) => void
  ): () => void {
    const subscribeAction = () => {
      if (!this.client?.connected) {
        console.warn('[WebSocket] Not connected. Cannot subscribe to incidents.');
        return;
      }

      try {
        const subscription = this.client.subscribe('/topic/incidents', (message: IMessage) => {
          try {
            const data: WebSocketMessage<IncidentResponse> = JSON.parse(message.body);
            if (data?.payload) {
              callback(data.payload);
            }
          } catch (error) {
            console.error('[WebSocket] Error parsing incident message:', error);
          }
        });

        this.subscriptions.set('incidents', subscription);
        console.log('[WebSocket] Subscribed to incidents');
      } catch (error) {
        console.error('[WebSocket] Error subscribing to incidents:', error);
      }
    };

    // If connected, subscribe immediately
    if (this.client?.connected) {
      subscribeAction();
    } else {
      // Queue subscription for when connection is established
      this.pendingSubscriptions.push(subscribeAction);
      console.log('[WebSocket] Queued subscription to incidents (waiting for connection)');
    }

    // Return unsubscribe function
    return () => {
      const subscription = this.subscriptions.get('incidents');
      if (subscription) {
        try {
          subscription.unsubscribe();
          this.subscriptions.delete('incidents');
          console.log('[WebSocket] Unsubscribed from incidents');
        } catch (error) {
          console.error('[WebSocket] Error unsubscribing from incidents:', error);
        }
      }
    };
  }

  /**
   * Subscribe to report updates (FIXED: Wait for connection before subscribing)
   */
  subscribeToReports(
    callback: (report: EmergencyReportResponse) => void
  ): () => void {
    const subscribeAction = () => {
      if (!this.client?.connected) {
        console.warn('[WebSocket] Not connected. Cannot subscribe to reports.');
        return;
      }

      try {
        const subscription = this.client.subscribe('/topic/reports', (message: IMessage) => {
          try {
            const data: WebSocketMessage<EmergencyReportResponse> = JSON.parse(message.body);
            if (data?.payload) {
              callback(data.payload);
            }
          } catch (error) {
            console.error('[WebSocket] Error parsing report message:', error);
          }
        });

        this.subscriptions.set('reports', subscription);
        console.log('[WebSocket] Subscribed to reports');
      } catch (error) {
        console.error('[WebSocket] Error subscribing to reports:', error);
      }
    };

    // If connected, subscribe immediately
    if (this.client?.connected) {
      subscribeAction();
    } else {
      // Queue subscription for when connection is established
      this.pendingSubscriptions.push(subscribeAction);
      console.log('[WebSocket] Queued subscription to reports (waiting for connection)');
    }

    // Return unsubscribe function
    return () => {
      const subscription = this.subscriptions.get('reports');
      if (subscription) {
        try {
          subscription.unsubscribe();
          this.subscriptions.delete('reports');
          console.log('[WebSocket] Unsubscribed from reports');
        } catch (error) {
          console.error('[WebSocket] Error unsubscribing from reports:', error);
        }
      }
    };
  }

  /**
   * Subscribe to emergency alerts (FIXED: Wait for connection before subscribing)
   */
  subscribeToAlerts(
    callback: (alert: any) => void
  ): () => void {
    const subscribeAction = () => {
      if (!this.client?.connected) {
        console.warn('[WebSocket] Not connected. Cannot subscribe to alerts.');
        return;
      }

      try {
        const subscription = this.client.subscribe('/topic/alerts', (message: IMessage) => {
          try {
            const data: WebSocketMessage = JSON.parse(message.body);
            if (data?.payload) {
              callback(data.payload);
            }
          } catch (error) {
            console.error('[WebSocket] Error parsing alert message:', error);
          }
        });

        this.subscriptions.set('alerts', subscription);
        console.log('[WebSocket] Subscribed to alerts');
      } catch (error) {
        console.error('[WebSocket] Error subscribing to alerts:', error);
      }
    };

    // If connected, subscribe immediately
    if (this.client?.connected) {
      subscribeAction();
    } else {
      // Queue subscription for when connection is established
      this.pendingSubscriptions.push(subscribeAction);
      console.log('[WebSocket] Queued subscription to alerts (waiting for connection)');
    }

    // Return unsubscribe function
    return () => {
      const subscription = this.subscriptions.get('alerts');
      if (subscription) {
        try {
          subscription.unsubscribe();
          this.subscriptions.delete('alerts');
          console.log('[WebSocket] Unsubscribed from alerts');
        } catch (error) {
          console.error('[WebSocket] Error unsubscribing from alerts:', error);
        }
      }
    };
  }

  /**
   * Subscribe to user-specific notifications (FIXED: Wait for connection before subscribing)
   */
  subscribeToUserNotifications(
    userId: string,
    callback: (notification: any) => void
  ): () => void {
    const subscribeAction = () => {
      if (!this.client?.connected) {
        console.warn('[WebSocket] Not connected. Cannot subscribe to user notifications.');
        return;
      }

      try {
        const subscription = this.client.subscribe(
          `/topic/user/${userId}/notifications`,
          (message: IMessage) => {
            try {
              const data: WebSocketMessage = JSON.parse(message.body);
              if (data?.payload) {
                callback(data.payload);
              }
            } catch (error) {
              console.error('[WebSocket] Error parsing notification message:', error);
            }
          }
        );

        this.subscriptions.set(`user-${userId}`, subscription);
        console.log(`[WebSocket] Subscribed to user notifications for ${userId}`);
      } catch (error) {
        console.error('[WebSocket] Error subscribing to user notifications:', error);
      }
    };

    // If connected, subscribe immediately
    if (this.client?.connected) {
      subscribeAction();
    } else {
      // Queue subscription for when connection is established
      this.pendingSubscriptions.push(subscribeAction);
      console.log(`[WebSocket] Queued subscription to user notifications for ${userId} (waiting for connection)`);
    }

    // Return unsubscribe function
    return () => {
      const subscription = this.subscriptions.get(`user-${userId}`);
      if (subscription) {
        try {
          subscription.unsubscribe();
          this.subscriptions.delete(`user-${userId}`);
          console.log(`[WebSocket] Unsubscribed from user notifications for ${userId}`);
        } catch (error) {
          console.error('[WebSocket] Error unsubscribing from user notifications:', error);
        }
      }
    };
  }

  /**
   * Send a message to the server
   */
  send(destination: string, body: any): void {
    if (!this.client?.connected) {
      console.warn('[WebSocket] Not connected. Cannot send message.');
      return;
    }

    try {
      this.client.publish({
        destination,
        body: JSON.stringify(body),
      });
    } catch (error) {
      console.error('[WebSocket] Error sending message:', error);
    }
  }

  /**
   * Check if WebSocket is connected
   */
  isConnected(): boolean {
    return this.client?.connected || false;
  }

  /**
   * Get connection state
   */
  getState(): string {
    if (!this.client) return 'DISCONNECTED';
    if (this.isConnecting) return 'CONNECTING';
    if (this.client.connected) return 'CONNECTED';
    return 'DISCONNECTED';
  }
}

// ============================================================================
// EXPORT SINGLETON INSTANCE
// ============================================================================

const websocketService = new WebSocketService();

export default websocketService;

// Made with Bob

import React from 'react';

// Enhanced Real-time Features with WebSocket connections
interface WebSocketMessage {
  type: 'metric_update' | 'device_status' | 'alert' | 'system_event';
  data: any;
  timestamp: number;
}

interface RealTimeConfig {
  updateInterval: number;
  bufferSize: number;
  enableWebSocket: boolean;
  alertThresholds: {
    cpu: number;
    memory: number;
    network: number;
    responseTime: number;
  };
}

class RealTimeService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 5000;
  private messageBuffer: WebSocketMessage[] = [];
  private subscribers: Map<string, Set<(data: any) => void>> = new Map();
  private config: RealTimeConfig;
  private isConnected = false;
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor(config: RealTimeConfig) {
    this.config = config;
    this.initializeSubscribers();
    if (config.enableWebSocket) {
      this.connect();
    }
  }

  private initializeSubscribers(): void {
    this.subscribers.set('metric_update', new Set());
    this.subscribers.set('device_status', new Set());
    this.subscribers.set('alert', new Set());
    this.subscribers.set('system_event', new Set());
    this.subscribers.set('connection_status', new Set());
  }

  // WebSocket Connection Management
  connect(): void {
    try {
      // In production, use your actual WebSocket server URL
      const wsUrl = process.env.NODE_ENV === 'production' 
        ? 'wss://your-monitoring-server.com/ws'
        : 'ws://localhost:8080/ws';

      this.ws = new WebSocket(wsUrl);
      
      this.ws.onopen = this.handleOpen.bind(this);
      this.ws.onmessage = this.handleMessage.bind(this);
      this.ws.onerror = this.handleError.bind(this);
      this.ws.onclose = this.handleClose.bind(this);

    } catch (error) {
      console.warn('WebSocket connection failed, falling back to polling:', error);
      this.fallbackToPolling();
    }
  }

  private handleOpen(): void {
    console.log('🔗 WebSocket connected');
    this.isConnected = true;
    this.reconnectAttempts = 0;
    this.startHeartbeat();
    this.notifySubscribers('connection_status', { connected: true, type: 'websocket' });
  }

  private handleMessage(event: MessageEvent): void {
    try {
      const message: WebSocketMessage = JSON.parse(event.data);
      this.processMessage(message);
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  private handleError(error: Event): void {
    console.error('WebSocket error:', error);
    this.notifySubscribers('connection_status', { connected: false, error: true });
  }

  private handleClose(): void {
    console.log('🔌 WebSocket disconnected');
    this.isConnected = false;
    this.stopHeartbeat();
    this.notifySubscribers('connection_status', { connected: false, type: 'disconnected' });
    
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.scheduleReconnect();
    } else {
      console.log('Max reconnection attempts reached, falling back to polling');
      this.fallbackToPolling();
    }
  }

  private scheduleReconnect(): void {
    this.reconnectAttempts++;
    const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1); // Exponential backoff
    
    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    setTimeout(() => {
      if (!this.isConnected) {
        this.connect();
      }
    }, delay);
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
      }
    }, 30000); // Send heartbeat every 30 seconds
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private fallbackToPolling(): void {
    console.log('🔄 Starting polling mode');
    this.notifySubscribers('connection_status', { connected: true, type: 'polling' });
    
    // Start polling for updates
    setInterval(() => {
      this.pollForUpdates();
    }, this.config.updateInterval);
  }

  private async pollForUpdates(): Promise<void> {
    try {
      // Simulate API calls for different data types
      const [metrics, devices, alerts] = await Promise.all([
        this.fetchMetrics(),
        this.fetchDeviceStatus(),
        this.fetchAlerts()
      ]);

      this.notifySubscribers('metric_update', metrics);
      this.notifySubscribers('device_status', devices);
      this.notifySubscribers('alert', alerts);
      
    } catch (error) {
      console.error('Polling update failed:', error);
    }
  }

  // Mock API calls (replace with actual API endpoints)
  private async fetchMetrics(): Promise<any> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      timestamp: Date.now(),
      cpu: Math.floor(Math.random() * 100),
      memory: Math.floor(Math.random() * 100),
      network: Math.floor(Math.random() * 100),
      responseTime: Math.floor(Math.random() * 1000)
    };
  }

  private async fetchDeviceStatus(): Promise<any> {
    await new Promise(resolve => setTimeout(resolve, 150));
    
    const devices = ['server-01', 'router-01', 'switch-01'].map(name => ({
      id: name,
      name,
      status: Math.random() > 0.1 ? 'online' : 'offline',
      cpu: Math.floor(Math.random() * 100),
      memory: Math.floor(Math.random() * 100),
      lastUpdate: Date.now()
    }));

    return devices;
  }

  private async fetchAlerts(): Promise<any> {
    await new Promise(resolve => setTimeout(resolve, 120));
    
    const alerts = [];
    if (Math.random() > 0.8) {
      alerts.push({
        id: `alert_${Date.now()}`,
        severity: Math.random() > 0.5 ? 'warning' : 'critical',
        message: 'High CPU usage detected',
        device: 'server-01',
        timestamp: Date.now()
      });
    }

    return alerts;
  }

  // Message Processing
  private processMessage(message: WebSocketMessage): void {
    // Add to buffer for replay/analysis
    this.addToBuffer(message);
    
    // Process based on message type
    switch (message.type) {
      case 'metric_update':
        this.handleMetricUpdate(message.data);
        break;
      case 'device_status':
        this.handleDeviceStatus(message.data);
        break;
      case 'alert':
        this.handleAlert(message.data);
        break;
      case 'system_event':
        this.handleSystemEvent(message.data);
        break;
    }
    
    // Notify subscribers
    this.notifySubscribers(message.type, message.data);
  }

  private addToBuffer(message: WebSocketMessage): void {
    this.messageBuffer.push(message);
    
    // Keep buffer size under control
    if (this.messageBuffer.length > this.config.bufferSize) {
      this.messageBuffer = this.messageBuffer.slice(-this.config.bufferSize);
    }
  }

  private handleMetricUpdate(data: any): void {
    // Check thresholds and generate alerts if needed
    if (data.cpu > this.config.alertThresholds.cpu) {
      this.generateAlert('cpu', data.cpu, 'CPU usage above threshold');
    }
    
    if (data.memory > this.config.alertThresholds.memory) {
      this.generateAlert('memory', data.memory, 'Memory usage above threshold');
    }
    
    if (data.network > this.config.alertThresholds.network) {
      this.generateAlert('network', data.network, 'Network usage above threshold');
    }
    
    if (data.responseTime > this.config.alertThresholds.responseTime) {
      this.generateAlert('responseTime', data.responseTime, 'Response time above threshold');
    }
  }

  private handleDeviceStatus(data: any): void {
    // Track device state changes
    data.forEach((device: any) => {
      if (device.status === 'offline') {
        this.generateAlert('device_offline', device.id, `Device ${device.name} is offline`);
      }
    });
  }

  private handleAlert(data: any): void {
    // Process incoming alerts
    console.log('🚨 New alert received:', data);
    
    // Could trigger notifications here
    if (data.severity === 'critical') {
      this.notifySubscribers('critical_alert', data);
    }
  }

  private handleSystemEvent(data: any): void {
    console.log('📡 System event:', data);
  }

  private generateAlert(type: string, value: any, message: string): void {
    const alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      value,
      message,
      severity: value > 90 ? 'critical' : 'warning',
      timestamp: Date.now(),
      device: 'system'
    };
    
    this.notifySubscribers('alert', alert);
  }

  // Subscription Management
  subscribe(eventType: string, callback: (data: any) => void): () => void {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, new Set());
    }
    
    this.subscribers.get(eventType)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.subscribers.get(eventType)?.delete(callback);
    };
  }

  private notifySubscribers(eventType: string, data: any): void {
    const subscribers = this.subscribers.get(eventType);
    if (subscribers) {
      subscribers.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in subscriber callback for ${eventType}:`, error);
        }
      });
    }
  }

  // Public Methods
  send(message: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, cannot send message');
    }
  }

  getConnectionStatus(): { connected: boolean; type: string } {
    return {
      connected: this.isConnected,
      type: this.isConnected ? 'websocket' : 'polling'
    };
  }

  getMessageBuffer(): WebSocketMessage[] {
    return [...this.messageBuffer];
  }

  updateConfig(newConfig: Partial<RealTimeConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.stopHeartbeat();
    this.isConnected = false;
  }

  // Advanced Features
  enableHighFrequencyMode(): void {
    this.config.updateInterval = 1000; // 1 second updates
    console.log('🚀 High frequency mode enabled');
  }

  enableLowLatencyMode(): void {
    this.config.updateInterval = 500; // 500ms updates
    console.log('⚡ Low latency mode enabled');
  }

  getRealtimeStats(): any {
    return {
      connectionStatus: this.getConnectionStatus(),
      messageBufferSize: this.messageBuffer.length,
      subscriberCount: Array.from(this.subscribers.values()).reduce((total, set) => total + set.size, 0),
      reconnectAttempts: this.reconnectAttempts,
      config: this.config
    };
  }
}

// Default configuration
const defaultRealTimeConfig: RealTimeConfig = {
  updateInterval: 3000,
  bufferSize: 1000,
  enableWebSocket: true,
  alertThresholds: {
    cpu: 85,
    memory: 90,
    network: 95,
    responseTime: 2000
  }
};

// Export singleton instance
export const realTimeService = new RealTimeService(defaultRealTimeConfig);

// React Hook for easy integration
export function useRealTimeData(eventType: string) {
  const [data, setData] = React.useState<any>(null);
  const [status, setStatus] = React.useState({ connected: false, type: 'disconnected' });

  React.useEffect(() => {
    const unsubscribeData = realTimeService.subscribe(eventType, setData);
    const unsubscribeStatus = realTimeService.subscribe('connection_status', setStatus);
    
    return () => {
      unsubscribeData();
      unsubscribeStatus();
    };
  }, [eventType]);

  return { data, status };
}

export default RealTimeService;
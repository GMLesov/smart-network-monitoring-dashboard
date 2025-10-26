// Advanced Alert Notification System
export interface NotificationConfig {
  id: string;
  name: string;
  enabled: boolean;
  triggers: {
    cpu: number;
    memory: number;
    network: number;
    deviceOffline: boolean;
  };
  channels: {
    email: boolean;
    sms: boolean;
    slack: boolean;
    webhook: boolean;
  };
  recipients: string[];
  escalation: {
    enabled: boolean;
    delayMinutes: number;
    escalationRecipients: string[];
  };
}

export interface Alert {
  id: string;
  timestamp: Date;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  deviceId?: string;
  metric?: string;
  value?: number;
  threshold?: number;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
  resolved: boolean;
  resolvedAt?: Date;
}

class NotificationService {
  private configs: NotificationConfig[] = [];
  private alerts: Alert[] = [];
  private escalationTimers: Map<string, NodeJS.Timeout> = new Map();

  constructor() {
    this.loadConfigs();
    this.startAlertMonitoring();
  }

  // Load notification configurations
  loadConfigs(): void {
    const saved = localStorage.getItem('notification-configs');
    if (saved) {
      this.configs = JSON.parse(saved);
    } else {
      // Default configuration
      this.configs = [{
        id: 'default',
        name: 'Default Alert Config',
        enabled: true,
        triggers: {
          cpu: 85,
          memory: 90,
          network: 95,
          deviceOffline: true
        },
        channels: {
          email: true,
          sms: false,
          slack: false,
          webhook: false
        },
        recipients: ['admin@company.com'],
        escalation: {
          enabled: true,
          delayMinutes: 15,
          escalationRecipients: ['manager@company.com']
        }
      }];
      this.saveConfigs();
    }
  }

  // Save notification configurations
  saveConfigs(): void {
    localStorage.setItem('notification-configs', JSON.stringify(this.configs));
  }

  // Create new alert
  createAlert(alert: Omit<Alert, 'id' | 'timestamp' | 'acknowledged' | 'resolved'>): Alert {
    const newAlert: Alert = {
      ...alert,
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      acknowledged: false,
      resolved: false
    };

    this.alerts.unshift(newAlert);
    this.processAlert(newAlert);
    this.saveAlerts();
    
    return newAlert;
  }

  // Process alert through notification system
  private processAlert(alert: Alert): void {
    for (const config of this.configs) {
      if (!config.enabled) continue;

      const shouldTrigger = this.shouldTriggerAlert(alert, config);
      if (shouldTrigger) {
        this.sendNotifications(alert, config);
        
        if (config.escalation.enabled && alert.severity === 'critical') {
          this.scheduleEscalation(alert, config);
        }
      }
    }
  }

  // Check if alert should trigger based on configuration
  private shouldTriggerAlert(alert: Alert, config: NotificationConfig): boolean {
    if (alert.metric === 'cpu' && alert.value && alert.value >= config.triggers.cpu) return true;
    if (alert.metric === 'memory' && alert.value && alert.value >= config.triggers.memory) return true;
    if (alert.metric === 'network' && alert.value && alert.value >= config.triggers.network) return true;
    if (alert.title.includes('offline') && config.triggers.deviceOffline) return true;
    
    return alert.severity === 'critical';
  }

  // Send notifications through configured channels
  private async sendNotifications(alert: Alert, config: NotificationConfig): Promise<void> {
    const message = this.formatAlertMessage(alert);

    if (config.channels.email) {
      await this.sendEmail(config.recipients, alert.title, message);
    }

    if (config.channels.sms) {
      await this.sendSMS(config.recipients, message);
    }

    if (config.channels.slack) {
      await this.sendSlack(message, alert.severity);
    }

    if (config.channels.webhook) {
      await this.sendWebhook(alert, config);
    }

    // Browser notification for immediate alerts
    this.sendBrowserNotification(alert);
  }

  // Format alert message
  private formatAlertMessage(alert: Alert): string {
    let message = `🚨 ${alert.title}\n\n`;
    message += `Severity: ${alert.severity.toUpperCase()}\n`;
    message += `Time: ${alert.timestamp.toLocaleString()}\n`;
    message += `Message: ${alert.message}\n`;
    
    if (alert.deviceId) {
      message += `Device: ${alert.deviceId}\n`;
    }
    
    if (alert.metric && alert.value !== undefined) {
      message += `${alert.metric.toUpperCase()}: ${alert.value}%`;
      if (alert.threshold) {
        message += ` (Threshold: ${alert.threshold}%)`;
      }
    }
    
    return message;
  }

  // Send email notification (mock implementation)
  private async sendEmail(recipients: string[], subject: string, message: string): Promise<void> {
    console.log('📧 Email Notification:', { recipients, subject, message });
    
    // In real implementation, integrate with email service (SendGrid, AWS SES, etc.)
    // await emailService.send({ to: recipients, subject, body: message });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // Send SMS notification (mock implementation)
  private async sendSMS(recipients: string[], message: string): Promise<void> {
    console.log('📱 SMS Notification:', { recipients, message });
    
    // In real implementation, integrate with SMS service (Twilio, AWS SNS, etc.)
    // await smsService.send({ to: recipients, message });
    
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // Send Slack notification (mock implementation)
  private async sendSlack(message: string, severity: string): Promise<void> {
    console.log('💬 Slack Notification:', { message, severity });
    
    // In real implementation, integrate with Slack API
    // await slackClient.postMessage({ channel: '#alerts', text: message });
    
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // Send webhook notification (mock implementation)
  private async sendWebhook(alert: Alert, config: NotificationConfig): Promise<void> {
    console.log('🔗 Webhook Notification:', { alert, config: config.name });
    
    // In real implementation, send HTTP POST to webhook URL
    // await fetch(webhookUrl, { method: 'POST', body: JSON.stringify(alert) });
    
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // Send browser notification
  private sendBrowserNotification(alert: Alert): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(alert.title, {
        body: alert.message,
        icon: alert.severity === 'critical' ? '🔴' : alert.severity === 'warning' ? '🟡' : '🔵',
        requireInteraction: alert.severity === 'critical'
      });
    }
  }

  // Schedule escalation for critical alerts
  private scheduleEscalation(alert: Alert, config: NotificationConfig): void {
    const timer = setTimeout(() => {
      if (!alert.acknowledged && !alert.resolved) {
        console.log('⏰ Escalating alert:', alert.id);
        this.sendEmail(
          config.escalation.escalationRecipients,
          `ESCALATED: ${alert.title}`,
          `This critical alert has not been acknowledged:\n\n${this.formatAlertMessage(alert)}`
        );
      }
      this.escalationTimers.delete(alert.id);
    }, config.escalation.delayMinutes * 60 * 1000);

    this.escalationTimers.set(alert.id, timer);
  }

  // Acknowledge alert
  acknowledgeAlert(alertId: string, acknowledgedBy: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert && !alert.acknowledged) {
      alert.acknowledged = true;
      alert.acknowledgedBy = acknowledgedBy;
      alert.acknowledgedAt = new Date();
      
      // Cancel escalation timer
      const timer = this.escalationTimers.get(alertId);
      if (timer) {
        clearTimeout(timer);
        this.escalationTimers.delete(alertId);
      }
      
      this.saveAlerts();
    }
  }

  // Resolve alert
  resolveAlert(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert && !alert.resolved) {
      alert.resolved = true;
      alert.resolvedAt = new Date();
      
      // Cancel escalation timer
      const timer = this.escalationTimers.get(alertId);
      if (timer) {
        clearTimeout(timer);
        this.escalationTimers.delete(alertId);
      }
      
      this.saveAlerts();
    }
  }

  // Get all alerts
  getAlerts(): Alert[] {
    return this.alerts;
  }

  // Get active alerts
  getActiveAlerts(): Alert[] {
    return this.alerts.filter(alert => !alert.resolved);
  }

  // Save alerts to localStorage
  private saveAlerts(): void {
    localStorage.setItem('alerts', JSON.stringify(this.alerts));
  }

  // Load alerts from localStorage
  private loadAlerts(): void {
    const saved = localStorage.getItem('alerts');
    if (saved) {
      this.alerts = JSON.parse(saved).map((alert: any) => ({
        ...alert,
        timestamp: new Date(alert.timestamp),
        acknowledgedAt: alert.acknowledgedAt ? new Date(alert.acknowledgedAt) : undefined,
        resolvedAt: alert.resolvedAt ? new Date(alert.resolvedAt) : undefined
      }));
    }
  }

  // Start monitoring for alert conditions
  private startAlertMonitoring(): void {
    this.loadAlerts();
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  // Add notification configuration
  addConfig(config: Omit<NotificationConfig, 'id'>): NotificationConfig {
    const newConfig: NotificationConfig = {
      ...config,
      id: `config_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    
    this.configs.push(newConfig);
    this.saveConfigs();
    return newConfig;
  }

  // Update notification configuration
  updateConfig(configId: string, updates: Partial<NotificationConfig>): void {
    const index = this.configs.findIndex(c => c.id === configId);
    if (index !== -1) {
      this.configs[index] = { ...this.configs[index], ...updates };
      this.saveConfigs();
    }
  }

  // Delete notification configuration
  deleteConfig(configId: string): void {
    this.configs = this.configs.filter(c => c.id !== configId);
    this.saveConfigs();
  }

  // Get notification configurations
  getConfigs(): NotificationConfig[] {
    return this.configs;
  }
}

export const notificationService = new NotificationService();
export default NotificationService;
import crypto from 'crypto';

// Enterprise Security Interfaces
interface SecurityUser {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'analyst' | 'viewer';
  mfaEnabled: boolean;
  lastLogin: Date;
  loginAttempts: number;
  isLocked: boolean;
  permissions: string[];
  sessionId?: string;
}

interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  success: boolean;
  details?: any;
}

interface SecurityConfig {
  passwordPolicy: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
    maxAge: number; // days
  };
  sessionPolicy: {
    timeout: number; // minutes
    maxConcurrent: number;
    requireMFA: boolean;
  };
  loginPolicy: {
    maxAttempts: number;
    lockoutDuration: number; // minutes
    enableRateLimiting: boolean;
  };
  auditPolicy: {
    retentionDays: number;
    enableRealTimeAlerts: boolean;
    sensitiveActions: string[];
  };
}

class EnterpriseSecurity {
  private users: SecurityUser[] = [];
  private auditLogs: AuditLog[] = [];
  private activeSessions: Map<string, any> = new Map();
  private config: SecurityConfig;
  private encryptionKey: string;

  constructor() {
    this.config = this.getDefaultConfig();
    this.encryptionKey = this.generateEncryptionKey();
    console.log('🔐 Enterprise security initialized with encryption key:', this.encryptionKey.substring(0, 8) + '...');
    this.loadStoredData();
    this.startSessionMonitoring();
    this.startAuditCleanup();
  }

  private getDefaultConfig(): SecurityConfig {
    return {
      passwordPolicy: {
        minLength: 12,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: true,
        maxAge: 90
      },
      sessionPolicy: {
        timeout: 30,
        maxConcurrent: 3,
        requireMFA: true
      },
      loginPolicy: {
        maxAttempts: 5,
        lockoutDuration: 15,
        enableRateLimiting: true
      },
      auditPolicy: {
        retentionDays: 365,
        enableRealTimeAlerts: true,
        sensitiveActions: ['login', 'logout', 'config_change', 'user_management', 'data_export']
      }
    };
  }

  private generateEncryptionKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  private encrypt(data: string): string {
    // Simplified encryption for demo - use proper encryption in production
    return Buffer.from(data).toString('base64');
  }

  private decrypt(encryptedData: string): string {
    // Simplified decryption for demo - use proper decryption in production
    return Buffer.from(encryptedData, 'base64').toString('utf-8');
  }

  // User Management
  async createUser(userData: Omit<SecurityUser, 'id' | 'lastLogin' | 'loginAttempts' | 'isLocked' | 'sessionId'>): Promise<SecurityUser> {
    const user: SecurityUser = {
      ...userData,
      id: this.generateUserId(),
      lastLogin: new Date(),
      loginAttempts: 0,
      isLocked: false
    };

    this.users.push(user);
    this.saveStoredData();
    
    await this.logAudit({
      userId: 'system',
      action: 'user_created',
      resource: `user:${user.id}`,
      success: true,
      details: { username: user.username, role: user.role }
    });

    return user;
  }

  async updateUser(userId: string, updates: Partial<SecurityUser>, performedBy: string): Promise<void> {
    const userIndex = this.users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    const oldUser = { ...this.users[userIndex] };
    this.users[userIndex] = { ...this.users[userIndex], ...updates };
    this.saveStoredData();

    await this.logAudit({
      userId: performedBy,
      action: 'user_updated',
      resource: `user:${userId}`,
      success: true,
      details: { oldRole: oldUser.role, newRole: updates.role, changes: Object.keys(updates) }
    });
  }

  async deleteUser(userId: string, performedBy: string): Promise<void> {
    const userIndex = this.users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    const user = this.users[userIndex];
    this.users.splice(userIndex, 1);
    this.saveStoredData();

    await this.logAudit({
      userId: performedBy,
      action: 'user_deleted',
      resource: `user:${userId}`,
      success: true,
      details: { username: user.username, role: user.role }
    });
  }

  // Authentication & Authorization
  async authenticate(username: string, password: string, mfaCode?: string, context?: any): Promise<{ success: boolean; user?: SecurityUser; sessionId?: string; error?: string }> {
    const user = this.users.find(u => u.username === username);
    
    if (!user) {
      await this.logAudit({
        userId: 'unknown',
        action: 'login_failed',
        resource: 'auth',
        success: false,
        details: { username, reason: 'user_not_found' }
      });
      return { success: false, error: 'Invalid credentials' };
    }

    if (user.isLocked) {
      await this.logAudit({
        userId: user.id,
        action: 'login_failed',
        resource: 'auth',
        success: false,
        details: { username, reason: 'account_locked' }
      });
      return { success: false, error: 'Account is locked' };
    }

    // Simulate password verification (in real app, use proper hashing)
    const passwordValid = await this.verifyPassword(password, user);
    
    if (!passwordValid) {
      user.loginAttempts++;
      if (user.loginAttempts >= this.config.loginPolicy.maxAttempts) {
        user.isLocked = true;
        setTimeout(() => {
          user.isLocked = false;
          user.loginAttempts = 0;
        }, this.config.loginPolicy.lockoutDuration * 60 * 1000);
      }
      
      this.saveStoredData();
      
      await this.logAudit({
        userId: user.id,
        action: 'login_failed',
        resource: 'auth',
        success: false,
        details: { username, reason: 'invalid_password', attempts: user.loginAttempts }
      });
      
      return { success: false, error: 'Invalid credentials' };
    }

    // MFA Verification
    if (user.mfaEnabled && !mfaCode) {
      return { success: false, error: 'MFA code required' };
    }

    if (user.mfaEnabled && mfaCode) {
      const mfaValid = await this.verifyMFACode(user.id, mfaCode);
      if (!mfaValid) {
        await this.logAudit({
          userId: user.id,
          action: 'login_failed',
          resource: 'auth',
          success: false,
          details: { username, reason: 'invalid_mfa' }
        });
        return { success: false, error: 'Invalid MFA code' };
      }
    }

    // Create session
    const sessionId = this.createSession(user, context);
    user.lastLogin = new Date();
    user.loginAttempts = 0;
    user.sessionId = sessionId;
    
    this.saveStoredData();

    await this.logAudit({
      userId: user.id,
      action: 'login_success',
      resource: 'auth',
      success: true,
      details: { username, sessionId }
    });

    return { success: true, user, sessionId };
  }

  async logout(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      this.activeSessions.delete(sessionId);
      
      await this.logAudit({
        userId: session.userId,
        action: 'logout',
        resource: 'auth',
        success: true,
        details: { sessionId }
      });
    }
  }

  // MFA Management
  async enableMFA(userId: string): Promise<{ secret: string; qrCode: string }> {
    const user = this.users.find(u => u.id === userId);
    if (!user) {
      throw new Error('User not found');
    }

    const secret = this.generateMFASecret();
    const qrCode = this.generateMFAQRCode(user.username, secret);

    user.mfaEnabled = true;
    this.saveStoredData();

    await this.logAudit({
      userId: userId,
      action: 'mfa_enabled',
      resource: 'auth',
      success: true
    });

    return { secret, qrCode };
  }

  async disableMFA(userId: string, performedBy: string): Promise<void> {
    const user = this.users.find(u => u.id === userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.mfaEnabled = false;
    this.saveStoredData();

    await this.logAudit({
      userId: performedBy,
      action: 'mfa_disabled',
      resource: `user:${userId}`,
      success: true
    });
  }

  // Session Management
  private createSession(user: SecurityUser, context: any = {}): string {
    const sessionId = crypto.randomBytes(32).toString('hex');
    const session = {
      id: sessionId,
      userId: user.id,
      username: user.username,
      role: user.role,
      createdAt: new Date(),
      lastActivity: new Date(),
      ipAddress: context.ipAddress || 'unknown',
      userAgent: context.userAgent || 'unknown',
      permissions: user.permissions
    };

    this.activeSessions.set(sessionId, session);
    
    // Cleanup old sessions if exceeding limit
    this.enforceSessionLimits(user.id);
    
    return sessionId;
  }

  validateSession(sessionId: string): { valid: boolean; user?: any } {
    const session = this.activeSessions.get(sessionId);
    
    if (!session) {
      return { valid: false };
    }

    // Check session timeout
    const now = new Date();
    const timeDiff = (now.getTime() - session.lastActivity.getTime()) / (1000 * 60);
    
    if (timeDiff > this.config.sessionPolicy.timeout) {
      this.activeSessions.delete(sessionId);
      return { valid: false };
    }

    // Update last activity
    session.lastActivity = now;
    
    return { valid: true, user: session };
  }

  private enforceSessionLimits(userId: string): void {
    const userSessions = Array.from(this.activeSessions.values())
      .filter(session => session.userId === userId)
      .sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime());

    if (userSessions.length > this.config.sessionPolicy.maxConcurrent) {
      const sessionsToRemove = userSessions.slice(this.config.sessionPolicy.maxConcurrent);
      sessionsToRemove.forEach(session => {
        this.activeSessions.delete(session.id);
      });
    }
  }

  // Permission Management
  hasPermission(userId: string, resource: string, action: string): boolean {
    const user = this.users.find(u => u.id === userId);
    if (!user) return false;

    // Admin has all permissions
    if (user.role === 'admin') return true;

    // Check specific permissions
    const permission = `${resource}:${action}`;
    return user.permissions.includes(permission) || user.permissions.includes(`${resource}:*`);
  }

  async grantPermission(userId: string, permission: string, grantedBy: string): Promise<void> {
    const user = this.users.find(u => u.id === userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (!user.permissions.includes(permission)) {
      user.permissions.push(permission);
      this.saveStoredData();

      await this.logAudit({
        userId: grantedBy,
        action: 'permission_granted',
        resource: `user:${userId}`,
        success: true,
        details: { permission }
      });
    }
  }

  async revokePermission(userId: string, permission: string, revokedBy: string): Promise<void> {
    const user = this.users.find(u => u.id === userId);
    if (!user) {
      throw new Error('User not found');
    }

    const index = user.permissions.indexOf(permission);
    if (index > -1) {
      user.permissions.splice(index, 1);
      this.saveStoredData();

      await this.logAudit({
        userId: revokedBy,
        action: 'permission_revoked',
        resource: `user:${userId}`,
        success: true,
        details: { permission }
      });
    }
  }

  // Audit Logging
  async logAudit(auditData: Omit<AuditLog, 'id' | 'timestamp' | 'ipAddress' | 'userAgent'>): Promise<void> {
    const log: AuditLog = {
      ...auditData,
      id: crypto.randomBytes(16).toString('hex'),
      timestamp: new Date(),
      ipAddress: 'localhost', // In real app, get from request
      userAgent: navigator.userAgent || 'unknown'
    };

    this.auditLogs.push(log);
    
    // Real-time alert for sensitive actions
    if (this.config.auditPolicy.enableRealTimeAlerts && 
        this.config.auditPolicy.sensitiveActions.includes(auditData.action)) {
      this.sendSecurityAlert(log);
    }

    this.saveAuditLogs();
  }

  getAuditLogs(filters?: {
    userId?: string;
    action?: string;
    dateRange?: { start: Date; end: Date };
    limit?: number;
  }): AuditLog[] {
    let logs = [...this.auditLogs];

    if (filters) {
      if (filters.userId) {
        logs = logs.filter(log => log.userId === filters.userId);
      }
      if (filters.action) {
        logs = logs.filter(log => log.action === filters.action);
      }
      if (filters.dateRange) {
        logs = logs.filter(log => 
          log.timestamp >= filters.dateRange!.start && 
          log.timestamp <= filters.dateRange!.end
        );
      }
      if (filters.limit) {
        logs = logs.slice(0, filters.limit);
      }
    }

    return logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  // Security Monitoring
  private startSessionMonitoring(): void {
    setInterval(() => {
      this.cleanupExpiredSessions();
    }, 60000); // Check every minute
  }

  private cleanupExpiredSessions(): void {
    const now = new Date();
    const expiredSessions: string[] = [];

    this.activeSessions.forEach((session, sessionId) => {
      const timeDiff = (now.getTime() - session.lastActivity.getTime()) / (1000 * 60);
      if (timeDiff > this.config.sessionPolicy.timeout) {
        expiredSessions.push(sessionId);
      }
    });

    expiredSessions.forEach(sessionId => {
      this.activeSessions.delete(sessionId);
    });
  }

  private startAuditCleanup(): void {
    setInterval(() => {
      this.cleanupOldAuditLogs();
    }, 24 * 60 * 60 * 1000); // Check daily
  }

  private cleanupOldAuditLogs(): void {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.config.auditPolicy.retentionDays);

    this.auditLogs = this.auditLogs.filter(log => log.timestamp > cutoffDate);
    this.saveAuditLogs();
  }

  private sendSecurityAlert(log: AuditLog): void {
    console.log('🚨 Security Alert:', {
      action: log.action,
      user: log.userId,
      timestamp: log.timestamp,
      details: log.details
    });
    
    // In real implementation, send to security team
    // Could integrate with notification service
  }

  // Helper Methods
  private generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async verifyPassword(password: string, _user: SecurityUser): Promise<boolean> {
    // In real implementation, use proper password hashing (bcrypt, scrypt, etc.)
    return password === 'secure123'; // Mock implementation
  }

  private async verifyMFACode(_userId: string, code: string): Promise<boolean> {
    // In real implementation, use TOTP library (authenticator)
    return code === '123456'; // Mock implementation
  }

  private generateMFASecret(): string {
    return crypto.randomBytes(20).toString('hex');
  }

  private generateMFAQRCode(username: string, secret: string): string {
    // In real implementation, generate actual QR code
    return `otpauth://totp/${username}?secret=${secret}&issuer=NetworkMonitor`;
  }

  // Data Persistence
  private loadStoredData(): void {
    try {
      const userData = localStorage.getItem('security_users');
      if (userData) {
        this.users = JSON.parse(this.decrypt(userData));
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
      this.users = [];
    }
  }

  private saveStoredData(): void {
    try {
      localStorage.setItem('security_users', this.encrypt(JSON.stringify(this.users)));
    } catch (error) {
      console.error('Failed to save user data:', error);
    }
  }

  private saveAuditLogs(): void {
    try {
      localStorage.setItem('audit_logs', this.encrypt(JSON.stringify(this.auditLogs)));
    } catch (error) {
      console.error('Failed to save audit logs:', error);
    }
  }

  // Public API
  getUsers(): SecurityUser[] {
    return this.users.map(user => ({
      ...user,
      // Don't expose sensitive session data
      sessionId: undefined
    }));
  }

  getActiveSessions(): any[] {
    return Array.from(this.activeSessions.values());
  }

  getSecurityConfig(): SecurityConfig {
    return { ...this.config };
  }

  updateSecurityConfig(config: Partial<SecurityConfig>, updatedBy: string): void {
    this.config = { ...this.config, ...config };
    this.logAudit({
      userId: updatedBy,
      action: 'config_change',
      resource: 'security_config',
      success: true,
      details: { changes: Object.keys(config) }
    });
  }

  getSecurityDashboard(): any {
    return {
      totalUsers: this.users.length,
      activeUsers: this.users.filter(u => !u.isLocked).length,
      lockedUsers: this.users.filter(u => u.isLocked).length,
      activeSessions: this.activeSessions.size,
      mfaEnabled: this.users.filter(u => u.mfaEnabled).length,
      recentLogins: this.auditLogs
        .filter(log => log.action === 'login_success')
        .slice(0, 10),
      failedLogins: this.auditLogs
        .filter(log => log.action === 'login_failed')
        .slice(0, 10),
      securityEvents: this.auditLogs
        .filter(log => this.config.auditPolicy.sensitiveActions.includes(log.action))
        .slice(0, 20)
    };
  }
}

// Export singleton instance
export const enterpriseSecurity = new EnterpriseSecurity();

export default EnterpriseSecurity;
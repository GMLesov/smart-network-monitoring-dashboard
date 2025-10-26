import React, { useState } from 'react'
import { Lock, User, Eye, EyeOff, Shield, AlertCircle } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { cn } from '../../utils'

const Login = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [selectedRole, setSelectedRole] = useState<'admin' | 'analyst' | 'viewer'>('admin')
  const { login, isLoading, error } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await login(credentials)
  }

  const handleQuickLogin = (role: 'admin' | 'analyst' | 'viewer') => {
    setCredentials({ username: role, password: 'password123' })
    setSelectedRole(role)
  }

  const roleDescriptions = {
    admin: 'Full system access with configuration and user management',
    analyst: 'Monitor devices, manage alerts, and generate reports',
    viewer: 'Read-only access to dashboards and system status'
  }

  return (
    <div className="min-h-screen bg-noc-bg flex items-center justify-center p-6">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="p-3 bg-noc-accent/20 rounded-full">
              <Shield className="h-12 w-12 text-noc-accent" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-noc-text">
            Network Operations Center
          </h2>
          <p className="mt-2 text-noc-text-muted">
            Sign in to access the monitoring dashboard
          </p>
        </div>

        <div className="card space-y-6">
          {/* Quick Login Options */}
          <div>
            <h3 className="text-sm font-medium text-noc-text mb-3">Quick Login Options</h3>
            <div className="grid grid-cols-3 gap-2">
              {(['admin', 'analyst', 'viewer'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleQuickLogin(role)}
                  className={cn(
                    "p-3 rounded-lg border text-center transition-all duration-200",
                    selectedRole === role
                      ? "border-noc-accent bg-noc-accent/10 text-noc-accent"
                      : "border-noc-border hover:border-noc-accent/50 text-noc-text-muted hover:text-noc-text"
                  )}
                >
                  <div className="text-xs font-medium capitalize">{role}</div>
                </button>
              ))}
            </div>
            <p className="text-xs text-noc-text-muted mt-2">
              {roleDescriptions[selectedRole]}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center space-x-2 p-3 bg-status-error/10 border border-status-error/20 rounded-lg">
                <AlertCircle className="h-4 w-4 text-status-error" />
                <span className="text-sm text-status-error">{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-noc-text mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-noc-text-muted" />
                <input
                  id="username"
                  type="text"
                  required
                  value={credentials.username}
                  onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-noc-surface border border-noc-border rounded-lg text-noc-text placeholder-noc-text-muted focus:outline-none focus:ring-2 focus:ring-noc-accent focus:border-transparent"
                  placeholder="Enter username"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-noc-text mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-noc-text-muted" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                  className="w-full pl-10 pr-12 py-3 bg-noc-surface border border-noc-border rounded-lg text-noc-text placeholder-noc-text-muted focus:outline-none focus:ring-2 focus:ring-noc-accent focus:border-transparent"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-noc-text-muted hover:text-noc-text"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                "w-full py-3 px-4 rounded-lg font-medium transition-all duration-200",
                "bg-noc-accent hover:bg-noc-accent/90 text-white",
                "focus:outline-none focus:ring-2 focus:ring-noc-accent focus:ring-offset-2 focus:ring-offset-noc-bg",
                isLoading && "opacity-50 cursor-not-allowed"
              )}
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Signing in...</span>
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="text-center">
            <div className="text-xs text-noc-text-muted space-y-1">
              <p>Demo Credentials:</p>
              <p><strong>admin</strong> / password123 - Full access</p>
              <p><strong>analyst</strong> / password123 - Monitoring & alerts</p>
              <p><strong>viewer</strong> / password123 - Read-only access</p>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-noc-text-muted">
          <p>© 2025 Network Operations Center. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}

export default Login